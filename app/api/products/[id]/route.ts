import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/db-helpers";
import type { DigitalProduct } from "@/types/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = (await request.json()) as Partial<DigitalProduct>;

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      let nextPrice = body.price ?? existing.price;

      if (Array.isArray(body.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        if (body.variants.length > 0) {
          nextPrice = Math.min(...body.variants.map((v) => v.price));
          await tx.productVariant.createMany({
            data: body.variants.map((v, idx) => ({
              id: v.id || `var-${Date.now()}-${idx}`,
              productId: id,
              sortOrder: idx,
              label: v.label,
              durationLabel: v.durationLabel ?? null,
              months: v.months,
              price: Math.max(0, Number(v.price) || 0),
              originalPrice: v.originalPrice ?? null,
              saveBadge: v.saveBadge ?? null,
              planType: v.planType ?? null,
              planLabel: v.planLabel ?? null,
              hasWarranty: v.hasWarranty !== false,
              requiresUpgradeEmail: Boolean(v.requiresUpgradeEmail),
              deliveryMode: v.deliveryMode ?? null,
              image: v.image ?? null,
              warrantyNote: v.warrantyNote ?? null,
            })),
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          name: body.name !== undefined ? body.name : undefined,
          shortDesc: body.shortDesc !== undefined ? body.shortDesc : undefined,
          description:
            body.description !== undefined ? body.description : undefined,
          image: body.image !== undefined ? body.image || null : undefined,
          stock:
            body.stock !== undefined
              ? Math.max(0, Math.floor(Number(body.stock) || 0))
              : undefined,
          price: nextPrice,
          originalPrice:
            body.originalPrice !== undefined
              ? body.originalPrice ?? null
              : undefined,
          badge: body.badge !== undefined ? body.badge ?? null : undefined,
          warrantyNote:
            body.warrantyNote !== undefined ? body.warrantyNote : undefined,
          hasWarranty:
            body.hasWarranty !== undefined ? body.hasWarranty : undefined,
        },
        include: { variants: true, reviews: true },
      });
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    console.error("[PATCH /api/products/[id]]", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("[DELETE /api/products/[id]]", error);
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm." },
      { status: 500 }
    );
  }
}
