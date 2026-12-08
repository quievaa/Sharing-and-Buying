// TypeScript / Next.js 16 route handler — POST /api/products/[id]/reviews (role + verifiedPurchase derived server-side)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { serializeProduct } from "@/lib/db-helpers";

const MAX_AUTHOR_LENGTH = 60;
const MAX_COMMENT_LENGTH = 1500;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getSessionUser();
    const body = (await request.json()) as {
      author?: string;
      rating?: number;
      comment?: string;
    };

    const author = (body.author?.trim() || session?.fullName || "").slice(
      0,
      MAX_AUTHOR_LENGTH
    );
    const comment = body.comment?.trim().slice(0, MAX_COMMENT_LENGTH);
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

      // Never trusted from the client: derived from the session + real delivered orders.
      const verifiedPurchase = session
        ? Boolean(
            await tx.order.findFirst({
              where: {
                userId: session.id,
                status: "DELIVERED",
                items: { some: { productId: id } },
              },
              select: { id: true },
            })
          )
        : false;
      const role =
        session?.role === "ADMIN" ? "Quản trị viên KT" : "Khách hàng KT";

      await tx.productReview.create({
        data: {
          id: `rv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          productId: id,
          author,
          role,
          rating,
          date: new Date().toISOString().slice(0, 10),
          comment,
          verifiedPurchase,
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
