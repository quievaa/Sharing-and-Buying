import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeTicket } from "@/lib/db-helpers";
import type { ChatSender } from "@/types/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      sender?: ChatSender;
      senderName?: string;
      text?: string;
    };

    const text = body.text?.trim();
    if (!text) {
      return NextResponse.json(
        { error: "Nội dung tin nhắn không được trống." },
        { status: 400 }
      );
    }

    const sender: ChatSender = body.sender ?? "USER";
    const senderName = body.senderName?.trim() || "Khách hàng";

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.supportTicket.findUnique({ where: { id } });
      if (!existing) return null;

      await tx.supportMessage.create({
        data: {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          ticketId: id,
          sender,
          senderName,
          text,
          timestamp: new Date().toISOString(),
          suggestHandoff: false,
        },
      });

      return tx.supportTicket.update({
        where: { id },
        data: {
          status:
            sender === "STAFF" && existing.status === "WAITING_STAFF"
              ? "IN_PROGRESS"
              : existing.status,
        },
        include: { messages: true },
      });
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên hỗ trợ." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { ticket: serializeTicket(updated) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/tickets/[id]/messages]", error);
    return NextResponse.json(
      { error: "Không thể gửi tin nhắn." },
      { status: 500 }
    );
  }
}
