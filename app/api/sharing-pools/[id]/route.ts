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
