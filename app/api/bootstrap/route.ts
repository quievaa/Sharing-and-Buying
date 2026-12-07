import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ensureSeeded,
  serializeCredential,
  serializeGmailStock,
  serializeOrder,
  serializeProduct,
  serializeSharingPool,
  serializeTicket,
} from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();

    const [
      productsRaw,
      poolsRaw,
      ordersRaw,
      vaultRaw,
      gmailStockRaw,
      ticketsRaw,
    ] = await Promise.all([
      prisma.product.findMany({
        include: { variants: true, reviews: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.sharingPool.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.deliveredCredential.findMany({
        orderBy: { activatedAt: "desc" },
      }),
      prisma.gmailStock.findMany({
        orderBy: { addedAt: "desc" },
      }),
      prisma.supportTicket.findMany({
        include: { messages: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json(
      {
        products: productsRaw.map(serializeProduct),
        sharingPools: poolsRaw.map(serializeSharingPool),
        orders: ordersRaw.map(serializeOrder),
        vault: vaultRaw.map(serializeCredential),
        gmailStock: gmailStockRaw.map(serializeGmailStock),
        supportTickets: ticketsRaw.map(serializeTicket),
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("[GET /api/bootstrap]", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu từ cơ sở dữ liệu." },
      { status: 500 }
    );
  }
}
