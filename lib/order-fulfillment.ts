// TypeScript / Next.js 16 server helper — shared, idempotent order fulfillment (Gmail stock pop + credentials)
import { randomBytes } from "crypto";
import type { Prisma } from "@prisma/client";
import type { AccountPlanType } from "@/types/store";

type OrderWithItemsRow = Prisma.OrderGetPayload<{ include: { items: true } }>;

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

export function parseDurationMonths(label: string): number {
  const normalized = String(label || "").slice(0, 120).toLowerCase();
  const years = extractLeadingNumberBefore(normalized, "năm");
  if (years) return Math.min(years, 10) * 12;
  const months = extractLeadingNumberBefore(normalized, "tháng");
  if (months) return Math.min(months, 120);
  return 1;
}

/**
 * Delivers an order inside an existing transaction.
 * Idempotent: if credentials already exist for the order, nothing is consumed again.
 */
export async function fulfillOrderInTx(
  tx: Prisma.TransactionClient,
  order: OrderWithItemsRow,
  joinedPoolIds: string[] = []
) {
  const existingCreds = await tx.deliveredCredential.findMany({
    where: { orderId: order.id },
  });
  if (existingCreds.length > 0) return existingCreds;

  const now = new Date();
  const nowIso = now.toISOString();

  const productIds = [...new Set(order.items.map((it) => it.productId))];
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

  const createdCredentials = [];
  let credSeq = 0;

  for (const item of order.items) {
    const prod = productMap.get(item.productId);
    const expires = new Date(now);
    expires.setMonth(expires.getMonth() + parseDurationMonths(item.variantLabel));

    const resolvedPlanType: AccountPlanType =
      (item.planType as AccountPlanType | null) ??
      (prod?.accountType as AccountPlanType | undefined) ??
      "PRIVATE_ACCOUNT";
    const isOwnerUpgrade = resolvedPlanType === "UPGRADE_OWNER";
    const isShared = resolvedPlanType === "SHARED_SLOT";

    const unitIterations =
      !isOwnerUpgrade && !isShared ? Math.max(1, item.quantity) : 1;

    for (let u = 0; u < unitIterations; u += 1) {
      let assignedEmail = item.upgradeEmail || order.deliveryEmail;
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
          id: `vlt-${Date.now()}-${credSeq}-${randomBytes(3).toString("hex")}`,
          orderId: order.id,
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
          hasWarranty: item.hasWarranty,
          status: "ACTIVE",
        },
      });
      createdCredentials.push(credRow);
      credSeq += 1;
    }
  }

  if (consumedGmailIds.length > 0) {
    await tx.gmailStock.updateMany({
      where: { id: { in: consumedGmailIds } },
      data: { status: "SOLD", soldToOrderId: order.id, soldAt: nowIso },
    });
  }

  for (const pid of productIds) {
    const qtyBought = order.items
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

  const poolIds = [
    ...new Set(
      [
        ...joinedPoolIds,
        ...order.items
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

  return createdCredentials;
}
