// TypeScript / Next.js 16 route handler — POST /api/tickets/[id]/messages (owner or admin only, sender derived server-side)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { serializeTicket } from "@/lib/db-helpers";
import type { ChatSender } from "@/types/store";

const MAX_TEXT_LENGTH = 2000;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await context.params;
    const body = (await request.json()) as {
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

    const isAdmin = user.role === "ADMIN";
    // The client-supplied sender is never trusted: only admins speak as STAFF.
    const sender: ChatSender = isAdmin ? "STAFF" : "USER";
    const senderName = isAdmin
      ? body.senderName?.trim().slice(0, 80) || "CSKH KT"
      : user.fullName;

    const outcome = await prisma.$transaction(async (tx) => {
      const existing = await tx.supportTicket.findUnique({ where: { id } });
      if (!existing) return { kind: "not_found" as const };
      if (!isAdmin && existing.userId !== user.id) {
        return { kind: "forbidden" as const };
      }

      await tx.supportMessage.create({
        data: {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          ticketId: id,
          sender,
          senderName,
          text: text.slice(0, MAX_TEXT_LENGTH),
          timestamp: new Date().toISOString(),
          suggestHandoff: false,
        },
      });

      const updated = await tx.supportTicket.update({
        where: { id },
        data: {
          status:
            sender === "STAFF" && existing.status === "WAITING_STAFF"
              ? "IN_PROGRESS"
              : existing.status,
        },
        include: { messages: true },
      });
      return { kind: "ok" as const, ticket: updated };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json(
        { error: "Không tìm thấy phiên hỗ trợ." },
        { status: 404 }
      );
    }
    if (outcome.kind === "forbidden") {
      return NextResponse.json(
        { error: "Bạn không có quyền gửi tin nhắn vào phiên hỗ trợ này." },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { ticket: serializeTicket(outcome.ticket) },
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
