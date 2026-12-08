import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;

    const updatedProductStock = await prisma.$transaction(async (tx) => {
      const existing = await tx.gmailStock.findUnique({ where: { id } });
      if (!existing) return null;

      await tx.gmailStock.delete({ where: { id } });

      if (existing.status === "AVAILABLE") {
        const gemini = await tx.product.findUnique({
          where: { id: "acc-gemini-pro" },
          select: { stock: true },
        });
        if (gemini && gemini.stock > 0) {
          const updated = await tx.product.update({
            where: { id: "acc-gemini-pro" },
            data: { stock: Math.max(0, gemini.stock - 1) },
            select: { stock: true },
          });
          return updated.stock;
        }
      }
      return null;
    });

    return NextResponse.json({ ok: true, id, updatedProductStock });
  } catch (error) {
    console.error("[DELETE /api/gmail-stock/[id]]", error);
    return NextResponse.json(
      { error: "Không thể xóa tài khoản khỏi kho." },
      { status: 500 }
    );
  }
}
