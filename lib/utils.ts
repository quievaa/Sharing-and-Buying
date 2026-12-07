import type {
  AccountCategory,
  AccountPlanType,
  DeliveryMode,
  OrderStatus,
} from "@/types/store";

export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | undefined
  | null
  | { [key: string]: unknown }
  | ClassValue[];

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (
      typeof input === "string" ||
      typeof input === "number" ||
      typeof input === "bigint"
    ) {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      const inner = cn(...input);
      if (inner) classes.push(inner);
    } else if (typeof input === "object") {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }

  return classes.join(" ");
}

export function formatCurrency(
  val: number | string | null | undefined,
  options?: { showUnit?: boolean; unit?: "₫" | "VNĐ" }
): string {
  if (val === null || val === undefined || isNaN(Number(val))) {
    return options?.showUnit === false ? "0" : "0 ₫";
  }

  const num = typeof val === "string" ? parseFloat(val) : val;
  const formatted = new Intl.NumberFormat("vi-VN").format(Math.round(num));

  if (options?.showUnit === false) {
    return formatted;
  }

  const unit = options?.unit ?? "₫";
  return `${formatted} ${unit}`;
}

export function formatDate(
  date: string | number | Date | null | undefined,
  format: "short" | "datetime" = "short"
): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  if (format === "datetime") {
    return `${hours}:${minutes} ${day}/${month}/${year}`;
  }
  return `${day}/${month}/${year}`;
}

export function calcDiscountPercent(
  price: number,
  originalPrice?: number
): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getCategoryLabel(category: AccountCategory): string {
  switch (category) {
    case "AI_TOOLS":
      return "Công cụ AI";
    case "ENTERTAINMENT":
      return "Giải trí & Streaming";
    case "DESIGN_WORK":
      return "Thiết kế & Văn phòng";
    case "DEV_CLOUD":
      return "Lập trình & Cloud";
    case "SECURITY_VPN":
      return "Bảo mật & VPN";
    case "EDUCATION":
      return "Học tập & Ngoại ngữ";
  }
}

export function getAccountTypeLabel(type: AccountPlanType): {
  label: string;
  shortLabel: string;
  variant: "brand" | "success" | "info";
} {
  switch (type) {
    case "UPGRADE_OWNER":
      return {
        label: "Add Family chính chủ",
        shortLabel: "Add Family",
        variant: "success",
      };
    case "PRIVATE_ACCOUNT":
      return {
        label: "Cấp Gmail riêng",
        shortLabel: "Cấp Gmail",
        variant: "brand",
      };
    case "SHARED_SLOT":
      return {
        label: "Gói dùng chung (Share Slot)",
        shortLabel: "Share Slot",
        variant: "info",
      };
  }
}

export function getDeliveryLabel(mode: DeliveryMode): string {
  return mode === "AUTO_30S"
    ? "Giao tự động 30 giây"
    : "Nâng cấp chính chủ 5 - 15 phút";
}

export function getOrderStatusBadge(status: OrderStatus): {
  label: string;
  variant: "warning" | "info" | "success" | "error" | "neutral";
} {
  switch (status) {
    case "PENDING":
      return { label: "Chờ thanh toán", variant: "warning" };
    case "PROCESSING":
      return { label: "Đang kích hoạt gói", variant: "info" };
    case "DELIVERED":
      return { label: "Đã giao tài khoản", variant: "success" };
    case "WARRANTY":
      return { label: "Đang bảo hành 1-1", variant: "warning" };
    case "CANCELLED":
      return { label: "Đã hủy", variant: "error" };
  }
}
