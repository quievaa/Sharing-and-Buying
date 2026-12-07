import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { INITIAL_ACCOUNTS } from "@/data/accounts";
import type {
  AccountCategory,
  AccountPlanType,
  ChatSender,
  DeliveredCredential,
  DeliveryMode,
  DigitalProduct,
  DurationVariant,
  GmailStockItem,
  Order,
  OrderStatus,
  ProductReview,
  SharingPool,
  StoreUser,
  SupportMessage,
  SupportTicket,
  UserRole,
} from "@/types/store";

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: { variants: true; reviews: true };
}>;

export type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: true };
}>;

export type TicketWithMessages = Prisma.SupportTicketGetPayload<{
  include: { messages: true };
}>;

function parseStringArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function serializeProduct(row: ProductWithRelations): DigitalProduct {
  const variants: DurationVariant[] = [...row.variants]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((v) => ({
      id: v.id,
      label: v.label,
      durationLabel: v.durationLabel ?? undefined,
      months: v.months,
      price: v.price,
      originalPrice: v.originalPrice ?? undefined,
      saveBadge: v.saveBadge ?? undefined,
      planType: (v.planType as AccountPlanType | null) ?? undefined,
      planLabel: v.planLabel ?? undefined,
      hasWarranty: v.hasWarranty,
      requiresUpgradeEmail: v.requiresUpgradeEmail,
      deliveryMode: (v.deliveryMode as DeliveryMode | null) ?? undefined,
      image: v.image ?? undefined,
      warrantyNote: v.warrantyNote ?? undefined,
    }));

  const reviews: ProductReview[] = [...row.reviews]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((r) => ({
      id: r.id,
      author: r.author,
      role: r.role,
      rating: r.rating,
      date: r.date,
      comment: r.comment,
      verifiedPurchase: r.verifiedPurchase,
    }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    provider: row.provider,
    brandCode: row.brandCode,
    accentHex: row.accentHex,
    image: row.image ?? undefined,
    category: row.category as AccountCategory,
    categoryLabel: row.categoryLabel,
    accountType: row.accountType as AccountPlanType,
    deliveryMode: row.deliveryMode as DeliveryMode,
    price: row.price,
    originalPrice: row.originalPrice ?? undefined,
    stock: row.stock,
    soldCount: row.soldCount,
    rating: row.rating,
    reviewCount: row.reviewCount,
    badge: row.badge ?? undefined,
    isFeatured: row.isFeatured,
    isFlashSale: row.isFlashSale,
    requiresUpgradeEmail: row.requiresUpgradeEmail,
    hasWarranty: row.hasWarranty,
    shortDesc: row.shortDesc,
    description: row.description,
    highlightPerks: parseStringArray(row.highlightPerksJson),
    features: parseStringArray(row.featuresJson),
    warrantyNote: row.warrantyNote,
    rules: parseStringArray(row.rulesJson),
    variants,
    tags: parseStringArray(row.tagsJson),
    reviews,
  };
}

export function serializeSharingPool(
  row: Prisma.SharingPoolGetPayload<object>
): SharingPool {
  return {
    id: row.id,
    productId: row.productId,
    serviceName: row.serviceName,
    brandCode: row.brandCode,
    accentHex: row.accentHex,
    image: row.image ?? undefined,
    category: row.category as AccountCategory,
    planName: row.planName,
    durationLabel: row.durationLabel,
    pricePerSlot: row.pricePerSlot,
    retailPrice: row.retailPrice,
    totalSlots: row.totalSlots,
    filledSlots: row.filledSlots,
    hostName: row.hostName,
    hostVerified: row.hostVerified,
    renewalDate: row.renewalDate,
    rules: parseStringArray(row.rulesJson),
  };
}

export function serializeOrder(row: OrderWithItems): Order {
  return {
    id: row.id,
    createdAt: row.createdAt,
    status: row.status as OrderStatus,
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    paymentMethod: row.paymentMethod as Order["paymentMethod"],
    deliveryEmail: row.deliveryEmail,
    contactTelegram: row.contactTelegram,
    note: row.note ?? undefined,
    promoCode: row.promoCode ?? undefined,
    items: row.items.map((it) => ({
      productId: it.productId,
      productName: it.productName,
      brandCode: it.brandCode,
      accentHex: it.accentHex,
      variantLabel: it.variantLabel,
      unitPrice: it.unitPrice,
      quantity: it.quantity,
      upgradeEmail: it.upgradeEmail ?? undefined,
      planType: (it.planType as AccountPlanType | null) ?? undefined,
      hasWarranty: it.hasWarranty,
    })),
  };
}

export function serializeCredential(
  row: Prisma.DeliveredCredentialGetPayload<object>
): DeliveredCredential {
  return {
    id: row.id,
    orderId: row.orderId,
    productId: row.productId,
    productName: row.productName,
    brandCode: row.brandCode,
    accentHex: row.accentHex,
    variantLabel: row.variantLabel,
    accountType: row.accountType as AccountPlanType,
    loginEmail: row.loginEmail,
    loginPassword: row.loginPassword ?? undefined,
    profilePin: row.profilePin ?? undefined,
    activationNote: row.activationNote,
    activatedAt: row.activatedAt,
    expiresAt: row.expiresAt,
    hasWarranty: row.hasWarranty,
    status: row.status as DeliveredCredential["status"],
  };
}

export function serializeGmailStock(
  row: Prisma.GmailStockGetPayload<object>
): GmailStockItem {
  return {
    id: row.id,
    email: row.email,
    password: row.password,
    note: row.note ?? undefined,
    status: row.status as GmailStockItem["status"],
    addedAt: row.addedAt,
    soldToOrderId: row.soldToOrderId ?? undefined,
    soldAt: row.soldAt ?? undefined,
  };
}

export function serializeTicket(row: TicketWithMessages): SupportTicket {
  const messages: SupportMessage[] = [...row.messages]
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((m) => ({
      id: m.id,
      sender: m.sender as ChatSender,
      senderName: m.senderName,
      text: m.text,
      timestamp: m.timestamp,
      suggestHandoff: m.suggestHandoff || undefined,
    }));

  return {
    id: row.id,
    createdAt: row.createdAt,
    customerName: row.customerName,
    customerTelegram: row.customerTelegram,
    orderCode: row.orderCode ?? undefined,
    reason: row.reason,
    status: row.status as SupportTicket["status"],
    messages,
  };
}

export function serializeUser(
  row: Prisma.UserGetPayload<object>
): StoreUser {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    telegramHandle: row.telegramHandle,
    role: row.role as UserRole,
    avatarInitials: row.avatarInitials,
    memberTier: row.memberTier as StoreUser["memberTier"],
    walletBalance: row.walletBalance,
  };
}

export function buildProductCreateInput(
  product: DigitalProduct
): Prisma.ProductCreateInput {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    provider: product.provider,
    brandCode: product.brandCode,
    accentHex: product.accentHex,
    image: product.image ?? null,
    category: product.category,
    categoryLabel: product.categoryLabel,
    accountType: product.accountType,
    deliveryMode: product.deliveryMode,
    price: product.price,
    originalPrice: product.originalPrice ?? null,
    stock: product.stock,
    soldCount: product.soldCount,
    rating: product.rating,
    reviewCount: product.reviewCount,
    badge: product.badge ?? null,
    isFeatured: Boolean(product.isFeatured),
    isFlashSale: Boolean(product.isFlashSale),
    requiresUpgradeEmail: Boolean(product.requiresUpgradeEmail),
    hasWarranty: product.hasWarranty !== false,
    shortDesc: product.shortDesc,
    description: product.description,
    highlightPerksJson: JSON.stringify(product.highlightPerks ?? []),
    featuresJson: JSON.stringify(product.features ?? []),
    warrantyNote: product.warrantyNote,
    rulesJson: JSON.stringify(product.rules ?? []),
    tagsJson: JSON.stringify(product.tags ?? []),
    variants: {
      create: (product.variants ?? []).map((v, idx) => ({
        id: v.id,
        sortOrder: idx,
        label: v.label,
        durationLabel: v.durationLabel ?? null,
        months: v.months,
        price: v.price,
        originalPrice: v.originalPrice ?? null,
        saveBadge: v.saveBadge ?? null,
        planType: v.planType ?? null,
        planLabel: v.planLabel ?? null,
        hasWarranty: v.hasWarranty !== false,
        requiresUpgradeEmail: Boolean(v.requiresUpgradeEmail),
        deliveryMode: v.deliveryMode ?? null,
        image: v.image ?? null,
        warrantyNote: v.warrantyNote ?? null,
      })),
    },
  };
}

let seedPromise: Promise<void> | null = null;

/**
 * Ensures the initial zero-state Gemini Pro catalog exists on first run.
 * Does NOT insert fake orders, reviews, stock, or sharing pools.
 */
export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const count = await prisma.product.count();
    if (count > 0) return;

    for (const acc of INITIAL_ACCOUNTS) {
      await prisma.product.upsert({
        where: { id: acc.id },
        update: {},
        create: buildProductCreateInput(acc),
      });
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}
