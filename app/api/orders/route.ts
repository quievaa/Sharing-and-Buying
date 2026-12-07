import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  serializeCredential,
  serializeGmailStock,
  serializeOrder,
  serializeProduct,
  serializeSharingPool,
  serializeUser,
} from "@/lib/db-helpers";
import type { AccountPlanType, OrderItem } from "@/types/store";

export const dynamic = "force-dynamic";

function extractLeadingNumberBefore(
  text: string,
  keyword: string
): number | null {
  const idx = text.indexOf(keyword);
  if (idx <= 0) return null;
  let end = idx - 1;
  while (end >= 0 && text[end] === " ") end -= 1;
  let start = end;
  while (start >= 0 && text[start] >= "0" && text[start] <= "9") start -= 1;
  const digits = text.slice(start + 1, end + 1);
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseDurationMonths(label: string): number {
  const normalized = String(label || "").slice(0, 120).toLowerCase();
  const years = extractLeadingNumberBefore(normalized, "năm");
  if (years) return Math.min(years, 10) * 12;
  const months = extractLeadingNumberBefore(normalized, "tháng");
  if (months) return Math.min(months, 120);
  return 1;
}

interface CreateOrderPayload {
  items: (OrderItem & { sharingPoolId?: string })[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "VIETQR" | "MOMO" | "VNPAY" | "WALLET_KT";
  deliveryEmail: string;
  contactTelegram: string;
  note?: string;
  promoCode?: string;
  userId?: string;
  joinedPoolIds?: string[];
}

export async function GET() {
  try {
    const rows = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders: rows.map(serializeOrder) });
  } catch (error) {
    console.error("[GET /api/orders]", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách đơn hàng." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as CreateOrderPayload;

    if (!payload.deliveryEmail?.trim() || !payload.contactTelegram?.trim()) {
      return NextResponse.json(
        { error: "Vui lòng nhập Email nhận tài khoản và Telegram liên hệ." },
        { status: 400 }
      );
    }

    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return NextResponse.json(
        { error: "Đơn hàng không có sản phẩm nào." },
        { status: 400 }
      );
    }

    const orderId = `ORD-KT-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const nowIso = now.toISOString();

    const txResult = await prisma.$transaction(async (tx) => {
      // Check wallet balance if paying via WALLET_KT
      let updatedUserRow = null;
      if (payload.paymentMethod === "WALLET_KT" && payload.userId) {
        const user = await tx.user.findUnique({
          where: { id: payload.userId },
        });
        if (!user) {
          throw new Error("WALLET_USER_NOT_FOUND");
        }
        if (user.walletBalance < payload.total) {
          throw new Error("INSUFFICIENT_WALLET_BALANCE");
        }
        updatedUserRow = await tx.user.update({
          where: { id: user.id },
          data: { walletBalance: Math.max(0, user.walletBalance - payload.total) },
        });
      }

      // Fetch referenced products & available Gmail stock inside transaction
      const productIds = [...new Set(payload.items.map((it) => it.productId))];
      const dbProducts = await tx.product.findMany({
        where: { id: { in: productIds } },
      });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      const availableGmails = await tx.gmailStock.findMany({
        where: { status: "AVAILABLE" },
        orderBy: { addedAt: "asc" },
      });
      let gmailCursor = 0;
      const consumedGmailIds: string[] = [];

      // Create Order + OrderItems
      const orderRow = await tx.order.create({
        data: {
          id: orderId,
          userId: payload.userId ?? null,
          createdAt: nowIso,
          status: "DELIVERED",
          subtotal: Math.max(0, Math.round(payload.subtotal)),
          discount: Math.max(0, Math.round(payload.discount)),
          total: Math.max(0, Math.round(payload.total)),
          paymentMethod: payload.paymentMethod,
          deliveryEmail: payload.deliveryEmail.trim(),
          contactTelegram: payload.contactTelegram.trim(),
          note: payload.note?.trim() || null,
          promoCode: payload.promoCode?.trim() || null,
          items: {
            create: payload.items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              brandCode: item.brandCode,
              accentHex: item.accentHex,
              variantLabel: item.variantLabel,
              unitPrice: Math.max(0, Math.round(item.unitPrice)),
              quantity: Math.max(1, Math.floor(item.quantity)),
              upgradeEmail: item.upgradeEmail ?? null,
              planType: item.planType ?? null,
              hasWarranty: item.hasWarranty !== false,
              sharingPoolId: item.sharingPoolId ?? null,
            })),
          },
        },
        include: { items: true },
      });

      // Deliver credentials
      const createdCredentials = [];
      let credSeq = 0;

      for (const item of payload.items) {
        const prod = productMap.get(item.productId);
        const expires = new Date(now);
        const addMonths = parseDurationMonths(item.variantLabel);
        expires.setMonth(expires.getMonth() + addMonths);

        const resolvedPlanType: AccountPlanType =
          (item.planType as AccountPlanType | undefined) ??
          (prod?.accountType as AccountPlanType | undefined) ??
          "PRIVATE_ACCOUNT";
        const resolvedHasWarranty =
          item.hasWarranty !== undefined
            ? item.hasWarranty
            : prod?.hasWarranty !== false;
        const isOwnerUpgrade = resolvedPlanType === "UPGRADE_OWNER";
        const isShared = resolvedPlanType === "SHARED_SLOT";

        // For PRIVATE_ACCOUNT, issue 1 credential per quantity unit so each Gmail nick is delivered separately
        const unitIterations =
          !isOwnerUpgrade && !isShared ? Math.max(1, item.quantity) : 1;

        for (let u = 0; u < unitIterations; u += 1) {
          let assignedEmail = item.upgradeEmail || payload.deliveryEmail.trim();
          let assignedPassword: string | null = null;
          let assignedNote = "";

          if (isOwnerUpgrade) {
            assignedNote = `Đã ghi nhận yêu cầu Add Family chính chủ cho ${assignedEmail}. Chủ shop sẽ gửi lời mời vào hộp thư trong 5 - 15 phút.`;
          } else if (isShared) {
            assignedNote =
              "Đã giữ slot nhóm mua chung. Lời mời kích hoạt sẽ được gửi vào email của bạn.";
          } else {
            const stockItem = availableGmails[gmailCursor];
            if (stockItem) {
              gmailCursor += 1;
              consumedGmailIds.push(stockItem.id);
              assignedEmail = stockItem.email;
              assignedPassword = stockItem.password;
              assignedNote =
                "Tài khoản Gmail cấp riêng đã xuất từ kho KT. Vui lòng đổi mật khẩu & bật 2FA ngay sau khi đăng nhập (gói không bảo hành).";
            } else {
              assignedEmail = "Đang chờ chủ shop xuất Gmail...";
              assignedPassword = null;
              assignedNote =
                "Kho Gmail xuất tự động tạm hết. Chủ shop sẽ giao tài khoản trực tiếp qua Telegram / Kho Tài Khoản trong 5 - 15 phút.";
            }
          }

          const credRow = await tx.deliveredCredential.create({
            data: {
              id: `vlt-${Date.now()}-${credSeq}`,
              orderId,
              productId: item.productId,
              productName: item.productName,
              brandCode: item.brandCode,
              accentHex: item.accentHex,
              variantLabel: item.variantLabel,
              accountType: resolvedPlanType,
              loginEmail: assignedEmail,
              loginPassword: assignedPassword,
              profilePin: isShared
                ? `Nhóm Family #01 • Slot 0${(credSeq % 4) + 1}`
                : null,
              activationNote: assignedNote,
              activatedAt: nowIso,
              expiresAt: expires.toISOString(),
              hasWarranty: resolvedHasWarranty,
              status: "ACTIVE",
            },
          });
          createdCredentials.push(credRow);
          credSeq += 1;
        }
      }

      // Mark popped GmailStock rows as SOLD
      if (consumedGmailIds.length > 0) {
        await tx.gmailStock.updateMany({
          where: { id: { in: consumedGmailIds } },
          data: {
            status: "SOLD",
            soldToOrderId: orderId,
            soldAt: nowIso,
          },
        });
      }

      // Update Product soldCount & stock
      for (const pid of productIds) {
        const qtyBought = payload.items
          .filter((it) => it.productId === pid)
          .reduce((sum, it) => sum + Math.max(1, it.quantity), 0);
        const existingProd = productMap.get(pid);
        if (existingProd && qtyBought > 0) {
          await tx.product.update({
            where: { id: pid },
            data: {
              soldCount: existingProd.soldCount + qtyBought,
              stock: Math.max(0, existingProd.stock - qtyBought),
            },
          });
        }
      }

      // Increment SharingPool filledSlots if any
      const poolIds = [
        ...new Set(
          [
            ...(payload.joinedPoolIds ?? []),
            ...payload.items
              .map((it) => it.sharingPoolId)
              .filter((x): x is string => Boolean(x)),
          ].filter(Boolean)
        ),
      ];
      for (const poolId of poolIds) {
        const pool = await tx.sharingPool.findUnique({ where: { id: poolId } });
        if (pool) {
          await tx.sharingPool.update({
            where: { id: poolId },
            data: {
              filledSlots: Math.min(pool.totalSlots, pool.filledSlots + 1),
            },
          });
        }
      }

      // Return refreshed slices so client stays 100% synced with SQLite
      const [productsRaw, poolsRaw, gmailStockRaw] = await Promise.all([
        tx.product.findMany({
          include: { variants: true, reviews: true },
          orderBy: { createdAt: "desc" },
        }),
        tx.sharingPool.findMany({ orderBy: { createdAt: "desc" } }),
        tx.gmailStock.findMany({ orderBy: { addedAt: "desc" } }),
      ]);

      return {
        order: serializeOrder(orderRow),
        credentials: createdCredentials.map(serializeCredential),
        products: productsRaw.map(serializeProduct),
        sharingPools: poolsRaw.map(serializeSharingPool),
        gmailStock: gmailStockRaw.map(serializeGmailStock),
        updatedUser: updatedUserRow ? serializeUser(updatedUserRow) : null,
      };
    });

    return NextResponse.json(txResult, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INSUFFICIENT_WALLET_BALANCE") {
        return NextResponse.json(
          { error: "Số dư Ví KT không đủ. Vui lòng chọn phương thức khác." },
          { status: 400 }
        );
      }
      if (error.message === "WALLET_USER_NOT_FOUND") {
        return NextResponse.json(
          { error: "Không tìm thấy tài khoản Ví KT. Vui lòng đăng nhập lại." },
          { status: 401 }
        );
      }
    }
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
