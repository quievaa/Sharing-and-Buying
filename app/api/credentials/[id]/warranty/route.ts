// TypeScript / Next.js 16 route handler — PATCH /api/credentials/[id]/warranty (owner or admin only)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { serializeCredential } from "@/lib/db-helpers";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await context.params;

    const existing = await prisma.deliveredCredential.findUnique({
      where: { id },
      include: { order: { select: { userId: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy mục tài khoản trong kho." },
        { status: 404 }
      );
    }
    if (user.role !== "ADMIN" && existing.order.userId !== user.id) {
      return NextResponse.json(
        { error: "Bạn không có quyền gửi bảo hành cho tài khoản này." },
        { status: 403 }
      );
    }
    if (!existing.hasWarranty) {
      return NextResponse.json(
        { error: "Gói này không áp dụng chính sách bảo hành." },
        { status: 400 }
      );
    }

    const updated = await prisma.deliveredCredential.update({
      where: { id },
      data: { status: "WARRANTY_REQUESTED" },
    });

    return NextResponse.json({ credential: serializeCredential(updated) });
  } catch (error) {
    console.error("[PATCH /api/credentials/[id]/warranty]", error);
    return NextResponse.json(
      { error: "Không thể gửi yêu cầu bảo hành." },
      { status: 500 }
    );
  }
}
