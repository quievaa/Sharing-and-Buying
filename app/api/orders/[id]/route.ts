// TypeScript / Next.js 16 route handler — PATCH /api/orders/[id] (admin only, idempotent fulfillment on DELIVERED)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fulfillOrderInTx } from "@/lib/order-fulfillment";
import {
  serializeCredential,
  serializeGmailStock,
  serializeOrder,
  serializeProduct,
  serializeSharingPool,
} from "@/lib/db-helpers";
import type { OrderStatus } from "@/types/store";

const VALID_STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "DELIVERED",
  "WARRANTY",
  "CANCELLED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = (await request.json()) as { status?: OrderStatus };

    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Trạng thái đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }
    const nextStatus = body.status;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!existing) return null;

      const updated = await tx.order.update({
        where: { id },
        data: { status: nextStatus },
        include: { items: true },
      });

      if (nextStatus === "DELIVERED" && existing.status !== "DELIVERED") {
        const credentials = await fulfillOrderInTx(tx, updated);
        const [productsRaw, poolsRaw, gmailStockRaw] = await Promise.all([
          tx.product.findMany({
            include: { variants: true, reviews: true },
            orderBy: { createdAt: "desc" },
          }),
          tx.sharingPool.findMany({ orderBy: { createdAt: "desc" } }),
          tx.gmailStock.findMany({ orderBy: { addedAt: "desc" } }),
        ]);
        return {
          order: serializeOrder(updated),
          credentials: credentials.map(serializeCredential),
          products: productsRaw.map(serializeProduct),
          sharingPools: poolsRaw.map(serializeSharingPool),
          gmailStock: gmailStockRaw.map(serializeGmailStock),
        };
      }

      return { order: serializeOrder(updated) };
    });

    if (!result) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng." },
        { status: 404 }
      );
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("[PATCH /api/orders/[id]]", error);
    return NextResponse.json(
      { error: "Không thể cập nhật trạng thái đơn hàng." },
      { status: 500 }
    );
  }
}
