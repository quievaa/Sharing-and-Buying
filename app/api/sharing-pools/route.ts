import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeSharingPool } from "@/lib/db-helpers";
import type { SharingPool } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.sharingPool.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      sharingPools: rows.map(serializeSharingPool),
    });
  } catch (error) {
    console.error("[GET /api/sharing-pools]", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách nhóm mua chung." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = (await request.json()) as Omit<SharingPool, "id">;
    if (!body.planName?.trim() || !body.serviceName?.trim()) {
      return NextResponse.json(
        { error: "Thiếu thông tin tên gói hoặc tên dịch vụ." },
        { status: 400 }
      );
    }

    const created = await prisma.sharingPool.create({
      data: {
        id: `pool-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        productId: body.productId || "acc-gemini-pro",
        serviceName: body.serviceName.trim(),
        brandCode: body.brandCode || "GEM",
        accentHex: body.accentHex || "#00d4ff",
        image: body.image ?? null,
        category: body.category || "AI_TOOLS",
        planName: body.planName.trim(),
        durationLabel: body.durationLabel || "1 Tháng",
        pricePerSlot: Math.max(0, Number(body.pricePerSlot) || 0),
        retailPrice: Math.max(0, Number(body.retailPrice) || 0),
        totalSlots: Math.max(2, Number(body.totalSlots) || 5),
        filledSlots: Math.max(0, Number(body.filledSlots) || 0),
        hostName: body.hostName || "KT Verified Host",
        hostVerified: body.hostVerified !== false,
        renewalDate: body.renewalDate || "Hàng tháng",
        rulesJson: JSON.stringify(body.rules ?? []),
      },
    });

    return NextResponse.json(
      { pool: serializeSharingPool(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/sharing-pools]", error);
    return NextResponse.json(
      { error: "Không thể tạo nhóm mua chung." },
      { status: 500 }
    );
  }
}
