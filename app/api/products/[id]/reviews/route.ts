import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/db-helpers";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      author?: string;
      role?: string;
      rating?: number;
      comment?: string;
      verifiedPurchase?: boolean;
    };

    const author = body.author?.trim();
    const comment = body.comment?.trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!author || !comment) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên và nội dung đánh giá." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({ where: { id } });
      if (!existing) return null;

      await tx.productReview.create({
        data: {
          id: `rv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          productId: id,
          author,
          role: body.role?.trim() || "Khách hàng KT",
          rating,
          date: new Date().toISOString().slice(0, 10),
          comment,
          verifiedPurchase: Boolean(body.verifiedPurchase),
        },
      });

      const allReviews = await tx.productReview.findMany({
        where: { productId: id },
        select: { rating: true },
      });

      const avg =
        allReviews.length > 0
          ? Number(
              (
                allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
              ).toFixed(1)
            )
          : 0;

      return tx.product.update({
        where: { id },
        data: {
          reviewCount: allReviews.length,
          rating: avg,
        },
        include: { variants: true, reviews: true },
      });
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { product: serializeProduct(updated) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/products/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Không thể gửi đánh giá." },
      { status: 500 }
    );
  }
}
