import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.sharingPool.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("[DELETE /api/sharing-pools/[id]]", error);
    return NextResponse.json(
      { error: "Không thể xóa nhóm mua chung." },
      { status: 500 }
    );
  }
}
