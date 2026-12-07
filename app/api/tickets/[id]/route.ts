import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeTicket } from "@/lib/db-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: "WAITING_STAFF" | "IN_PROGRESS" | "RESOLVED";
    };

    const status = body.status ?? "RESOLVED";
    const updated = await prisma.supportTicket.update({
      where: { id },
      data: { status },
      include: { messages: true },
    });

    return NextResponse.json({ ticket: serializeTicket(updated) });
  } catch (error) {
    console.error("[PATCH /api/tickets/[id]]", error);
    return NextResponse.json(
      { error: "Không thể cập nhật phiên hỗ trợ." },
      { status: 500 }
    );
  }
}
