import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { INITIAL_ACCOUNTS } from "@/data/accounts";
import {
  buildProductCreateInput,
  serializeProduct,
} from "@/lib/db-helpers";

export async function POST() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const products = await prisma.$transaction(async (tx) => {
      await tx.deliveredCredential.deleteMany();
      await tx.orderItem.deleteMany();
      await tx.order.deleteMany();
      await tx.gmailStock.deleteMany();
      await tx.supportMessage.deleteMany();
      await tx.supportTicket.deleteMany();
      await tx.sharingPool.deleteMany();
      await tx.productReview.deleteMany();
      await tx.productVariant.deleteMany();
      await tx.product.deleteMany();

      const created = [];
      for (const acc of INITIAL_ACCOUNTS) {
        const row = await tx.product.create({
          data: buildProductCreateInput(acc),
          include: { variants: true, reviews: true },
        });
        created.push(row);
      }
      return created.map(serializeProduct);
    });

    return NextResponse.json({
      ok: true,
      products,
      sharingPools: [],
      orders: [],
      vault: [],
      gmailStock: [],
      supportTickets: [],
    });
  } catch (error) {
    console.error("[POST /api/admin/reset]", error);
    return NextResponse.json(
      { error: "Không thể reset cơ sở dữ liệu." },
      { status: 500 }
    );
  }
}
