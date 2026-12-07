import type {
  DigitalProduct,
  SharingPool,
  Order,
  DeliveredCredential,
} from "@/types/store";

export const INITIAL_ACCOUNTS: DigitalProduct[] = [
  {
    id: "acc-gemini-pro",
    slug: "gemini-pro-google-ai-2tb",
    name: "Gemini Pro (Google AI Pro + 2TB Google One)",
    provider: "Google AI",
    brandCode: "GEM",
    accentHex: "#00d4ff",
    image: "/images/gemini-pro-family.svg",
    category: "AI_TOOLS",
    categoryLabel: "Công cụ AI",
    accountType: "UPGRADE_OWNER",
    deliveryMode: "MANUAL_15M",
    price: 19000,
    originalPrice: 489000,
    stock: 0,
    soldCount: 0,
    rating: 0,
    reviewCount: 0,
    badge: "GEMINI PRO",
    isFeatured: true,
    isFlashSale: true,
    requiresUpgradeEmail: true,
    hasWarranty: true,
    shortDesc:
      "Tùy chọn 2 hình thức: Add Family chính chủ (Có bảo hành Full Time) hoặc Tài khoản mail cấp riêng (Giao 30s, không bảo hành). Hỗ trợ kỳ hạn 1 / 3 / 6 / 12 tháng.",
    description:
      "Trải nghiệm trọn vẹn hệ sinh thái trí tuệ nhân tạo Google AI Pro (Gemini Pro mới nhất, Deep Research, NotebookLM Plus, Veo tạo video và 2TB Google One). Bấm Mua để chọn linh hoạt giữa gói Add Family chính chủ (có bảo hành trọn thời hạn) hoặc Tài khoản mail cấp riêng (giao tự động 30s, không bảo hành) với 4 kỳ hạn 1, 3, 6 và 12 tháng.",
    highlightPerks: [
      "Add Family (Có BH)",
      "Cấp Mail Riêng (Không BH)",
      "1 / 3 / 6 / 12 Tháng",
    ],
    features: [
      "Truy cập mô hình Gemini Pro mới nhất, Deep Research, NotebookLM Plus & tạo video Veo",
      "Tích hợp Gemini trực tiếp trong Gmail, Google Docs, Sheets, Slides & Meet",
      "Tặng kèm 2.000GB (2TB) dung lượng Google Drive, Gmail & Google Photos riêng tư 100%",
      "Linh hoạt 2 gói: Add Family chính chủ (Có bảo hành Full Time) hoặc Cấp mail riêng (Giao 30s, không bảo hành)",
    ],
    warrantyNote:
      "Add Family chính chủ CÓ BẢO HÀNH Full toàn bộ thời hạn gói. Tài khoản mail cấp riêng KHÔNG bảo hành (chỉ bao đăng nhập lần đầu).",
    rules: [
      "Gói Add Family chính chủ: Chỉ cần điền Gmail (không cần mật khẩu), yêu cầu chưa đổi Family khác trong 12 tháng — CÓ bảo hành Full thời hạn.",
      "Gói Tài khoản mail cấp riêng: Nhận ngay Email + Mật khẩu sau 30 giây, tự do đổi pass & bật 2FA — KHÔNG áp dụng bảo hành sau khi đăng nhập thành công lần đầu.",
      "Toàn bộ tệp Google Drive 2TB và lịch sử trò chuyện Gemini là riêng tư 100%.",
    ],
    variants: [
      // === ADD FAMILY CHÍNH CHỦ (CÓ BẢO HÀNH) ===
      {
        id: "gem-fam-1m",
        label: "Add Family Chính Chủ • 1 Tháng",
        durationLabel: "1 Tháng",
        months: 1,
        price: 29000,
        originalPrice: 489000,
        planType: "UPGRADE_OWNER",
        planLabel: "Add Family Chính Chủ",
        hasWarranty: true,
        requiresUpgradeEmail: true,
        deliveryMode: "MANUAL_15M",
        image: "/images/gemini-pro-family.svg",
        warrantyNote:
          "CÓ BẢO HÀNH Full 1 tháng. Rớt Family hoặc lỗi gói shop add lại ngay trong 15 phút.",
      },
      {
        id: "gem-fam-3m",
        label: "Add Family Chính Chủ • 3 Tháng",
        durationLabel: "3 Tháng",
        months: 3,
        price: 79000,
        originalPrice: 1467000,
        saveBadge: "-9%",
        planType: "UPGRADE_OWNER",
        planLabel: "Add Family Chính Chủ",
        hasWarranty: true,
        requiresUpgradeEmail: true,
        deliveryMode: "MANUAL_15M",
        image: "/images/gemini-pro-family.svg",
        warrantyNote:
          "CÓ BẢO HÀNH Full 3 tháng. Rớt Family hoặc lỗi gói shop add lại ngay hoặc hoàn tiền theo ngày còn lại.",
      },
      {
        id: "gem-fam-6m",
        label: "Add Family Chính Chủ • 6 Tháng",
        durationLabel: "6 Tháng",
        months: 6,
        price: 149000,
        originalPrice: 2934000,
        saveBadge: "-14%",
        planType: "UPGRADE_OWNER",
        planLabel: "Add Family Chính Chủ",
        hasWarranty: true,
        requiresUpgradeEmail: true,
        deliveryMode: "MANUAL_15M",
        image: "/images/gemini-pro-family.svg",
        warrantyNote:
          "CÓ BẢO HÀNH Full 6 tháng. Rớt Family hoặc lỗi gói shop add lại ngay hoặc hoàn tiền theo ngày còn lại.",
      },
      {
        id: "gem-fam-12m",
        label: "Add Family Chính Chủ • 12 Tháng",
        durationLabel: "12 Tháng",
        months: 12,
        price: 269000,
        originalPrice: 5868000,
        saveBadge: "BEST",
        planType: "UPGRADE_OWNER",
        planLabel: "Add Family Chính Chủ",
        hasWarranty: true,
        requiresUpgradeEmail: true,
        deliveryMode: "MANUAL_15M",
        image: "/images/gemini-pro-family.svg",
        warrantyNote:
          "CÓ BẢO HÀNH Full 12 tháng. Rớt Family hoặc lỗi gói shop add lại ngay hoặc hoàn tiền theo ngày còn lại.",
      },

      // === TÀI KHOẢN MAIL CẤP RIÊNG (KHÔNG BẢO HÀNH) ===
      {
        id: "gem-gml-1m",
        label: "Tài Khoản Mail Cấp Riêng • 1 Tháng",
        durationLabel: "1 Tháng",
        months: 1,
        price: 19000,
        originalPrice: 489000,
        planType: "PRIVATE_ACCOUNT",
        planLabel: "Tài khoản mail cấp riêng",
        hasWarranty: false,
        requiresUpgradeEmail: false,
        deliveryMode: "AUTO_30S",
        image: "/images/gemini-pro-gmail.svg",
        warrantyNote:
          "KHÔNG BẢO HÀNH (chỉ bao đăng nhập & kiểm tra đúng gói lần đầu ngay khi nhận). Cần bảo hành vui lòng chọn Add Family.",
      },
      {
        id: "gem-gml-3m",
        label: "Tài Khoản Mail Cấp Riêng • 3 Tháng",
        durationLabel: "3 Tháng",
        months: 3,
        price: 49000,
        originalPrice: 1467000,
        saveBadge: "-14%",
        planType: "PRIVATE_ACCOUNT",
        planLabel: "Tài khoản mail cấp riêng",
        hasWarranty: false,
        requiresUpgradeEmail: false,
        deliveryMode: "AUTO_30S",
        image: "/images/gemini-pro-gmail.svg",
        warrantyNote:
          "KHÔNG BẢO HÀNH (chỉ bao đăng nhập & kiểm tra đúng gói lần đầu ngay khi nhận). Cần bảo hành vui lòng chọn Add Family.",
      },
      {
        id: "gem-gml-6m",
        label: "Tài Khoản Mail Cấp Riêng • 6 Tháng",
        durationLabel: "6 Tháng",
        months: 6,
        price: 89000,
        originalPrice: 2934000,
        saveBadge: "-22%",
        planType: "PRIVATE_ACCOUNT",
        planLabel: "Tài khoản mail cấp riêng",
        hasWarranty: false,
        requiresUpgradeEmail: false,
        deliveryMode: "AUTO_30S",
        image: "/images/gemini-pro-gmail.svg",
        warrantyNote:
          "KHÔNG BẢO HÀNH (chỉ bao đăng nhập & kiểm tra đúng gói lần đầu ngay khi nhận). Cần bảo hành vui lòng chọn Add Family.",
      },
      {
        id: "gem-gml-12m",
        label: "Tài Khoản Mail Cấp Riêng • 12 Tháng",
        durationLabel: "12 Tháng",
        months: 12,
        price: 159000,
        originalPrice: 5868000,
        saveBadge: "BEST",
        planType: "PRIVATE_ACCOUNT",
        planLabel: "Tài khoản mail cấp riêng",
        hasWarranty: false,
        requiresUpgradeEmail: false,
        deliveryMode: "AUTO_30S",
        image: "/images/gemini-pro-gmail.svg",
        warrantyNote:
          "KHÔNG BẢO HÀNH (chỉ bao đăng nhập & kiểm tra đúng gói lần đầu ngay khi nhận). Cần bảo hành vui lòng chọn Add Family.",
      },
    ],
    tags: [
      "gemini",
      "gemini-pro",
      "add-family",
      "cap-gmail",
      "mail-cap-rieng",
      "2tb",
      "ai",
    ],
    reviews: [],
  },
];

export const INITIAL_SHARING_POOLS: SharingPool[] = [];

export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_VAULT: DeliveredCredential[] = [];

export const PROMO_CODES: Record<
  string,
  { percent: number; maxDiscount: number; label: string }
> = {
  KTSHARE10: {
    percent: 10,
    maxDiscount: 150000,
    label: "Giảm 10% tối đa 150.000₫ cho mọi gói tài khoản tại KT",
  },
  GEMINIPRO: {
    percent: 12,
    maxDiscount: 200000,
    label: "Ưu đãi 12% dành riêng cho gói Gemini Pro",
  },
  NEWUSER: {
    percent: 8,
    maxDiscount: 100000,
    label: "Quà chào mừng thành viên mới KT — Giảm 8%",
  },
};
