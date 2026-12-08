export type AccountCategory =
  | "AI_TOOLS"
  | "ENTERTAINMENT"
  | "DESIGN_WORK"
  | "DEV_CLOUD"
  | "SECURITY_VPN"
  | "EDUCATION";

export type AccountPlanType =
  | "UPGRADE_OWNER"
  | "PRIVATE_ACCOUNT"
  | "SHARED_SLOT";

export type DeliveryMode = "AUTO_30S" | "MANUAL_15M";

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "DELIVERED"
  | "WARRANTY"
  | "CANCELLED";

export type UserRole = "CUSTOMER" | "ADMIN";

export interface DurationVariant {
  id: string;
  label: string;
  durationLabel?: string;
  months: number;
  price: number;
  originalPrice?: number;
  saveBadge?: string;
  planType?: AccountPlanType;
  planLabel?: string;
  hasWarranty?: boolean;
  requiresUpgradeEmail?: boolean;
  deliveryMode?: DeliveryMode;
  image?: string;
  warrantyNote?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface DigitalProduct {
  id: string;
  slug: string;
  name: string;
  provider: string;
  brandCode: string;
  accentHex: string;
  image?: string;
  category: AccountCategory;
  categoryLabel: string;
  accountType: AccountPlanType;
  deliveryMode: DeliveryMode;
  price: number; // starting price (matches first variant)
  originalPrice?: number;
  stock: number; // available keys / slots
  soldCount: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  isFeatured?: boolean;
  isFlashSale?: boolean;
  requiresUpgradeEmail?: boolean;
  shortDesc: string;
  description: string;
  highlightPerks: string[];
  features: string[];
  warrantyNote: string;
  hasWarranty?: boolean;
  rules: string[];
  variants: DurationVariant[];
  tags: string[];
  reviews: ProductReview[];
}

export interface SharingPool {
  id: string;
  productId: string;
  serviceName: string;
  brandCode: string;
  accentHex: string;
  image?: string;
  category: AccountCategory;
  planName: string;
  durationLabel: string;
  pricePerSlot: number;
  retailPrice: number;
  totalSlots: number;
  filledSlots: number;
  hostName: string;
  hostVerified: boolean;
  renewalDate: string;
  rules: string[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  upgradeEmail?: string;
  sharingPoolId?: string;
  planType?: AccountPlanType;
  hasWarranty?: boolean;
}

export interface DeliveredCredential {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  brandCode: string;
  accentHex: string;
  variantLabel: string;
  accountType: AccountPlanType;
  loginEmail: string;
  loginPassword?: string;
  profilePin?: string;
  activationNote: string;
  activatedAt: string;
  expiresAt: string;
  hasWarranty?: boolean;
  status: "ACTIVE" | "WARRANTY_REQUESTED";
}

export interface OrderItem {
  productId: string;
  variantId?: string;
  sharingPoolId?: string;
  productName: string;
  brandCode: string;
  accentHex: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  upgradeEmail?: string;
  planType?: AccountPlanType;
  hasWarranty?: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "VIETQR" | "MOMO" | "VNPAY" | "WALLET_KT";
  deliveryEmail: string;
  contactTelegram: string;
  note?: string;
  promoCode?: string;
}

export interface StoreUser {
  id: string;
  fullName: string;
  email: string;
  telegramHandle: string;
  role: UserRole;
  avatarInitials: string;
  memberTier: "PRO" | "VIP" | "ADMIN";
  walletBalance: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error";
}

export type ChatSender = "USER" | "AI" | "STAFF" | "SYSTEM";

export interface SupportMessage {
  id: string;
  sender: ChatSender;
  senderName: string;
  text: string;
  timestamp: string;
  suggestHandoff?: boolean;
}

export interface SupportTicket {
  id: string;
  createdAt: string;
  customerName: string;
  customerTelegram: string;
  orderCode?: string;
  reason: string;
  status: "WAITING_STAFF" | "IN_PROGRESS" | "RESOLVED";
  messages: SupportMessage[];
}

export interface GmailStockItem {
  id: string;
  email: string;
  password: string;
  note?: string;
  status: "AVAILABLE" | "SOLD";
  addedAt: string;
  soldToOrderId?: string;
  soldAt?: string;
}


