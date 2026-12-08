// TypeScript / Next.js 16 route handler — GET/POST /api/orders (server-side pricing, atomic wallet, auth required)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { fulfillOrderInTx } from "@/lib/order-fulfillment";
import { PROMO_CODES } from "@/data/accounts";
import {
  serializeCredential,
  serializeGmailStock,
  serializeOrder,
  serializeProduct,
  serializeSharingPool,
  serializeUser,
} from "@/lib/db-helpers";
import type { AccountPlanType } from "@/types/store";

export const dynamic = "force-dynamic";

const ALLOWED_PAYMENT_METHODS = ["VIETQR", "MOMO", "VNPAY", "WALLET_KT"] as const;
type PaymentMethod = (typeof ALLOWED_PAYMENT_METHODS)[number];

interface CreateOrderItemPayload {
  productId?: string;
  variantId?: string;
  variantLabel?: string;
  quantity?: number;
  upgradeEmail?: string;
  sharingPoolId?: string;
}

interface CreateOrderPayload {
  items?: CreateOrderItemPayload[];
  paymentMethod?: string;
  deliveryEmail?: string;
  contactTelegram?: string;
  note?: string;
  promoCode?: string;
  joinedPoolIds?: string[];
}

interface ResolvedItem {
  productId: string;
  productName: string;
  brandCode: string;
  accentHex: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  upgradeEmail: string | null;
  planType: AccountPlanType;
  hasWarranty: boolean;
  sharingPoolId: string | null;
}

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const rows = await prisma.order.findMany({
      where: user.role === "ADMIN" ? undefined : { userId: user.id },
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
    const auth = await requireAuth();
    if (auth.error) return auth.error;
    const { user } = auth;

    const payload = (await request.json()) as CreateOrderPayload;

    const paymentMethod = payload.paymentMethod as PaymentMethod;
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Phương thức thanh toán không hợp lệ." },
        { status: 400 }
      );
    }

    const deliveryEmail = payload.deliveryEmail?.trim() ?? "";
    const contactTelegram = payload.contactTelegram?.trim() ?? "";
    if (!deliveryEmail || !contactTelegram) {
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

    for (const item of payload.items) {
      const qty = Number(item?.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        return NextResponse.json(
          { error: "Số lượng sản phẩm không hợp lệ (1 - 50)." },
          { status: 400 }
        );
      }
    }

    const orderId = `ORD-KT-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();

    const txResult = await prisma.$transaction(async (tx) => {
      const requestedProductIds = [
        ...new Set(
          payload.items!
            .map((it) => it.productId)
            .filter((id): id is string => typeof id === "string" && id !== "")
        ),
      ];
      const requestedPoolIds = [
        ...new Set(
          payload.items!
            .map((it) => it.sharingPoolId)
            .filter((id): id is string => typeof id === "string" && id !== "")
        ),
      ];

      const [dbProducts, dbPools] = await Promise.all([
        tx.product.findMany({
          where: { id: { in: requestedProductIds } },
          include: { variants: true },
        }),
        tx.sharingPool.findMany({ where: { id: { in: requestedPoolIds } } }),
      ]);
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      const poolMap = new Map(dbPools.map((p) => [p.id, p]));

      // Resolve every item's authoritative price/metadata from the DB — client prices are ignored.
      const resolvedItems: ResolvedItem[] = [];
      for (const item of payload.items!) {
        const quantity = Number(item.quantity);
        const upgradeEmail = item.upgradeEmail?.trim() || null;

        if (item.sharingPoolId) {
          const pool = poolMap.get(item.sharingPoolId);
          if (!pool || pool.filledSlots >= pool.totalSlots) {
            throw new Error("INVALID_ORDER_ITEM");
          }
          resolvedItems.push({
            productId: pool.productId,
            productName: pool.serviceName,
            brandCode: pool.brandCode,
            accentHex: pool.accentHex,
            variantLabel: `Share Slot • ${pool.planName} (${pool.durationLabel})`,
            unitPrice: pool.pricePerSlot,
            quantity,
            upgradeEmail,
            planType: "SHARED_SLOT",
            hasWarranty: true,
            sharingPoolId: pool.id,
          });
          continue;
        }

        const product = item.productId ? productMap.get(item.productId) : undefined;
        if (!product) throw new Error("INVALID_ORDER_ITEM");

        const variant =
          product.variants.find((v) => v.id === item.variantId) ??
          product.variants.find((v) => v.label === item.variantLabel);
        if (product.variants.length > 0 && !variant) {
          throw new Error("INVALID_ORDER_ITEM");
        }

        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          brandCode: product.brandCode,
          accentHex: product.accentHex,
          variantLabel: variant ? variant.label : "Gói tiêu chuẩn",
          unitPrice: variant ? variant.price : product.price,
          quantity,
          upgradeEmail,
          planType: (variant?.planType ?? product.accountType) as AccountPlanType,
          hasWarranty: variant ? variant.hasWarranty : product.hasWarranty,
          sharingPoolId: null,
        });
      }

      const serverSubtotal = resolvedItems.reduce(
        (sum, it) => sum + it.unitPrice * it.quantity,
        0
      );
      const promoKey = payload.promoCode?.trim().toUpperCase() ?? "";
      const promo = promoKey ? PROMO_CODES[promoKey] : undefined;
      const serverDiscount = promo
        ? Math.min(
            promo.maxDiscount,
            Math.round((serverSubtotal * promo.percent) / 100)
          )
        : 0;
      const serverTotal = Math.max(0, serverSubtotal - serverDiscount);

      // Atomic wallet deduction bound to the authenticated user only.
      let updatedUserRow = null;
      if (paymentMethod === "WALLET_KT") {
        const deduct = await tx.user.updateMany({
          where: { id: user.id, walletBalance: { gte: serverTotal } },
          data: { walletBalance: { decrement: serverTotal } },
        });
        if (deduct.count === 0) throw new Error("INSUFFICIENT_WALLET_BALANCE");
        updatedUserRow = await tx.user.findUnique({ where: { id: user.id } });
      }

      const initialStatus = paymentMethod === "WALLET_KT" ? "DELIVERED" : "PENDING";

      const orderRow = await tx.order.create({
        data: {
          id: orderId,
          userId: user.id,
          createdAt: nowIso,
          status: initialStatus,
          subtotal: serverSubtotal,
          discount: serverDiscount,
          total: serverTotal,
          paymentMethod,
          deliveryEmail,
          contactTelegram,
          note: payload.note?.trim() || null,
          promoCode: promo ? promoKey : null,
          items: {
            create: resolvedItems.map((it) => ({
              productId: it.productId,
              productName: it.productName,
              brandCode: it.brandCode,
              accentHex: it.accentHex,
              variantLabel: it.variantLabel,
              unitPrice: it.unitPrice,
              quantity: it.quantity,
              upgradeEmail: it.upgradeEmail,
              planType: it.planType,
              hasWarranty: it.hasWarranty,
              sharingPoolId: it.sharingPoolId,
            })),
          },
        },
        include: { items: true },
      });

      // PENDING orders (VietQR / MoMo / VNPay) are fulfilled later by an admin.
      const createdCredentials =
        initialStatus === "DELIVERED"
          ? await fulfillOrderInTx(tx, orderRow, payload.joinedPoolIds ?? [])
          : [];

      const [productsRaw, poolsRaw, gmailStockRaw] = await Promise.all([
        tx.product.findMany({
          include: { variants: true, reviews: true },
          orderBy: { createdAt: "desc" },
        }),
        tx.sharingPool.findMany({ orderBy: { createdAt: "desc" } }),
        user.role === "ADMIN"
          ? tx.gmailStock.findMany({ orderBy: { addedAt: "desc" } })
          : Promise.resolve(null),
      ]);

      return {
        order: serializeOrder(orderRow),
        credentials: createdCredentials.map(serializeCredential),
        products: productsRaw.map(serializeProduct),
        sharingPools: poolsRaw.map(serializeSharingPool),
        gmailStock: gmailStockRaw ? gmailStockRaw.map(serializeGmailStock) : undefined,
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
      if (error.message === "INVALID_ORDER_ITEM") {
        return NextResponse.json(
          {
            error:
              "Có sản phẩm trong giỏ không còn hợp lệ hoặc đã hết slot. Vui lòng tải lại trang.",
          },
          { status: 400 }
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
