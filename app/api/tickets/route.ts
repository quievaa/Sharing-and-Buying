import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeTicket } from "@/lib/db-helpers";
import type { SupportMessage } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.supportTicket.findMany({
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
    const body = (await request.json()) as {
      customerName?: string;
      customerTelegram?: string;
      orderCode?: string;
      reason?: string;
      messages?: SupportMessage[];
    };

    const customerName = body.customerName?.trim() || "Khách hàng KT";
    const customerTelegram = body.customerTelegram?.trim() || "Chưa cung cấp";
    const reason = body.reason?.trim() || "Yêu cầu hỗ trợ từ khách hàng";

    const now = new Date();
    const nowIso = now.toISOString();
    const ticketId = `CSKH-${Math.floor(100000 + Math.random() * 900000)}`;

    const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
    const staffWelcomeTs = new Date(now.getTime() + 10).toISOString();

    const messagesToCreate = [
      ...incomingMessages.map((m, idx) => ({
        id: `msg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        sender: m.sender,
        senderName: m.senderName,
        text: m.text,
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
