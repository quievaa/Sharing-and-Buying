import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeCredential } from "@/lib/db-helpers";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const existing = await prisma.deliveredCredential.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy mục tài khoản trong kho." },
        { status: 404 }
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
