// TypeScript / Next.js 16 route handler — GET/POST /api/tickets (auth required, tickets bound to userId)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { serializeTicket } from "@/lib/db-helpers";
import type { SupportMessage } from "@/types/store";

export const dynamic = "force-dynamic";

const MAX_TRANSCRIPT_MESSAGES = 30;
const MAX_TEXT_LENGTH = 2000;

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const rows = await prisma.supportTicket.findMany({
      where: user.role === "ADMIN" ? undefined : { userId: user.id },
      include: { messages: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ tickets: rows.map(serializeTicket) });
  } catch (error) {
    console.error("[GET /api/tickets]", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách ticket CSKH." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const body = (await request.json()) as {
      customerName?: string;
      customerTelegram?: string;
      orderCode?: string;
      reason?: string;
      messages?: SupportMessage[];
    };

    const customerName = body.customerName?.trim() || user.fullName;
    const customerTelegram = body.customerTelegram?.trim() || "Chưa cung cấp";
    const reason = body.reason?.trim() || "Yêu cầu hỗ trợ từ khách hàng";

    const now = new Date();
    const nowIso = now.toISOString();
    const ticketId = `CSKH-${Math.floor(100000 + Math.random() * 900000)}`;

    // Only USER / AI transcript lines are accepted from the client — never STAFF / SYSTEM.
    const incomingMessages = (Array.isArray(body.messages) ? body.messages : [])
      .filter(
        (m) =>
          m &&
          (m.sender === "USER" || m.sender === "AI") &&
          typeof m.text === "string" &&
          m.text.trim() !== ""
      )
      .slice(-MAX_TRANSCRIPT_MESSAGES);
    const staffWelcomeTs = new Date(now.getTime() + 10).toISOString();

    const messagesToCreate = [
      ...incomingMessages.map((m, idx) => ({
        id: `msg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        sender: m.sender,
        senderName:
          m.sender === "USER"
            ? user.fullName
            : String(m.senderName ?? "Trợ lý AI KT").slice(0, 80),
        text: m.text.slice(0, MAX_TEXT_LENGTH),
        timestamp: m.timestamp || nowIso,
        suggestHandoff: Boolean(m.suggestHandoff),
      })),
      {
        id: `msg-staff-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sender: "STAFF",
        senderName: "CSKH KT",
        text: `Chào ${customerName}, mình đã tiếp nhận phiên hỗ trợ ${ticketId} kèm toàn bộ lịch sử chat từ AI. Mình đang kiểm tra yêu cầu của bạn và sẽ phản hồi ngay tại đây (hoặc qua Telegram ${customerTelegram}).`,
        timestamp: staffWelcomeTs,
        suggestHandoff: false,
      },
    ];

    const created = await prisma.supportTicket.create({
      data: {
        id: ticketId,
        userId: user.id,
        createdAt: nowIso,
        customerName,
        customerTelegram,
        orderCode: body.orderCode?.trim() || null,
        reason,
        status: "IN_PROGRESS",
        messages: {
          create: messagesToCreate,
        },
      },
      include: { messages: true },
    });

    return NextResponse.json(
      { ticket: serializeTicket(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/tickets]", error);
    return NextResponse.json(
      { error: "Không thể tạo phiên hỗ trợ CSKH." },
      { status: 500 }
    );
  }
}
