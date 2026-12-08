import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeGmailStock } from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const rows = await prisma.gmailStock.findMany({
      orderBy: { addedAt: "desc" },
    });
    return NextResponse.json({ gmailStock: rows.map(serializeGmailStock) });
  } catch (error) {
    console.error("[GET /api/gmail-stock]", error);
    return NextResponse.json(
      { error: "Không thể tải kho Gmail." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = (await request.json()) as { rawLines?: string };
    const rawLines = body.rawLines ?? "";
    const now = new Date().toISOString();

    const lines = rawLines
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: {
      id: string;
      email: string;
      password: string;
      note: string | null;
      status: string;
      addedAt: string;
    }[] = [];

    lines.forEach((line, idx) => {
      const parts = line.split(/[|:\t,;]+/).map((s) => s.trim());
      if (parts.length >= 2 && parts[0].includes("@")) {
        parsed.push({
          id: `gml-${Date.now()}-${idx}-${Math.random()
            .toString(36)
            .slice(2, 5)}`,
          email: parts[0],
          password: parts[1],
          note: parts.slice(2).join(" ") || null,
          status: "AVAILABLE",
          addedAt: now,
        });
      }
    });

    if (parsed.length === 0) {
      return NextResponse.json(
        {
          error:
            "Không nhận diện được dòng Gmail hợp lệ (dùng định dạng: email@gmail.com|matkhau).",
          addedCount: 0,
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.gmailStock.createMany({ data: parsed });

      const geminiProduct = await tx.product.findUnique({
        where: { id: "acc-gemini-pro" },
        select: { id: true, stock: true },
      });

      let updatedProductStock: number | null = null;
      if (geminiProduct) {
        const updated = await tx.product.update({
          where: { id: "acc-gemini-pro" },
          data: { stock: { increment: parsed.length } },
          select: { stock: true },
        });
        updatedProductStock = updated.stock;
      }

      const createdRows = await tx.gmailStock.findMany({
        where: { id: { in: parsed.map((p) => p.id) } },
        orderBy: { addedAt: "desc" },
      });

      return {
        items: createdRows.map(serializeGmailStock),
        updatedProductStock,
      };
    });

    return NextResponse.json(
      {
        addedCount: result.items.length,
        items: result.items,
        updatedProductStock: result.updatedProductStock,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/gmail-stock]", error);
    return NextResponse.json(
      { error: "Không thể nhập kho Gmail." },
      { status: 500 }
    );
  }
}
