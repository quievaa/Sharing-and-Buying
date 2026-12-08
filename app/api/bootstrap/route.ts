// TypeScript / Next.js 16 route handler — GET /api/bootstrap (role-scoped data; no public secrets)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  ensureSeeded,
  serializeCredential,
  serializeGmailStock,
  serializeOrder,
  serializeProduct,
  serializeSharingPool,
  serializeTicket,
  serializeUser,
} from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();

    const session = await getSessionUser();
    const isAdmin = session?.role === "ADMIN";

    const [
      productsRaw,
      poolsRaw,
      ordersRaw,
      vaultRaw,
      gmailStockRaw,
      ticketsRaw,
    ] = await Promise.all([
      prisma.product.findMany({
        include: { variants: true, reviews: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.sharingPool.findMany({
        orderBy: { createdAt: "desc" },
      }),
      session
        ? prisma.order.findMany({
            where: isAdmin ? undefined : { userId: session.id },
            include: { items: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      session
        ? prisma.deliveredCredential.findMany({
            where: isAdmin ? undefined : { order: { userId: session.id } },
            orderBy: { activatedAt: "desc" },
          })
        : Promise.resolve([]),
      isAdmin
        ? prisma.gmailStock.findMany({ orderBy: { addedAt: "desc" } })
        : Promise.resolve([]),
      session
        ? prisma.supportTicket.findMany({
            where: isAdmin ? undefined : { userId: session.id },
            include: { messages: true },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    ]);

    return NextResponse.json(
      {
        currentUser: session ? serializeUser(session) : null,
        products: productsRaw.map(serializeProduct),
        sharingPools: poolsRaw.map(serializeSharingPool),
        orders: ordersRaw.map(serializeOrder),
        vault: vaultRaw.map(serializeCredential),
        gmailStock: gmailStockRaw.map(serializeGmailStock),
        supportTickets: ticketsRaw.map(serializeTicket),
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("[GET /api/bootstrap]", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu từ cơ sở dữ liệu." },
      { status: 500 }
    );
  }
}
