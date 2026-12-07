"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  KeyRound,
  Users,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Layers,
  BadgeCheck,
  Zap,
  Plus,
  Minus,
  ArrowUpRight,
  ShoppingCart,
  QrCode,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/store/product-card";
import { ServiceArtwork } from "@/components/store/service-artwork";
import { QuickBuyModal } from "@/components/store/quick-buy-modal";
import { useStore } from "@/context/store-context";
import { formatCurrency } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { products, sharingPools, joinSharingPool } = useStore();
  const [activeCategoryTab, setActiveCategoryTab] = React.useState("ALL");
  const [heroBuyModalOpen, setHeroBuyModalOpen] = React.useState(false);
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);

  // Hero search state
  const [heroKeyword, setHeroKeyword] = React.useState("");
  const [heroCategory, setHeroCategory] = React.useState("");
  const [heroPlanType, setHeroPlanType] = React.useState("");

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroKeyword.trim()) params.set("q", heroKeyword.trim());
    if (heroCategory) params.set("category", heroCategory);
    if (heroPlanType) params.set("plan", heroPlanType);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  const spotlight = products[0];
  const featuredPool = sharingPools[0];

  const quickFilters = [
    { label: "Gemini Pro — Add Family (Có BH)", href: "/products/acc-gemini-pro" },
    { label: "Gemini Pro — Cấp Mail Riêng", href: "/products/acc-gemini-pro" },
    { label: "Nhóm Mua chung Family", href: "/sharing" },
  ];

  const steps = [
    {
      icon: Search,
      step: "01",
      title: "Chọn gói & kỳ hạn sử dụng",
      desc: "Chọn gói nâng cấp chính chủ hoặc ghép nhóm Share Slot theo thời hạn 1 Tháng, 3 Tháng, 6 Tháng hoặc 1 Năm.",
    },
    {
      icon: QrCode,
      step: "02",
      title: "Thanh toán VietQR nhanh gọn",
      desc: "Chuyển khoản VietQR, MoMo hoặc dùng số dư Ví KT. Đơn hàng được ghi nhận và xử lý ngay lập tức.",
    },
    {
      icon: KeyRound,
      step: "03",
      title: "Kích hoạt ngay trên Gmail",
      desc: "Nhận lời mời nâng cấp trực tiếp hoặc thông tin tài khoản tại Kho Tài Khoản (/account) cùng bảo hành Full Time.",
    },
  ];

  const faqs = [
    {
      q: "Nâng cấp Gemini Pro chính chủ có cần cung cấp mật khẩu Gmail không?",
      a: "KHÔNG cần mật khẩu. Bạn chỉ cần điền địa chỉ Gmail muốn nâng cấp, hệ thống gửi lời mời hợp lệ từ Google để bạn bấm chấp nhận và kích hoạt ngay lập tức.",
    },
    {
      q: "Dữ liệu trên Google Drive 2TB và lịch sử chat Gemini có bị người khác xem không?",
      a: "Hoàn toàn KHÔNG. Mọi tệp tin trên Google Drive, ảnh Google Photos và lịch sử trò chuyện Gemini của bạn đều được Google bảo mật tách biệt 100%.",
    },
    {
      q: "Chính sách bảo hành giữa gói Add Family và gói Cấp Gmail riêng khác nhau thế nào?",
      a: "Gói Add Family chính chủ CÓ BẢO HÀNH Full toàn bộ thời hạn gói (rớt gói shop add lại hoặc hoàn tiền theo ngày còn lại). Riêng gói Cấp Gmail riêng KHÔNG áp dụng bảo hành sau khi khách đã đăng nhập thành công lần đầu.",
    },
    {
      q: "Sau này shop có thêm các tài khoản dịch vụ khác không?",
      a: "Có! Nền tảng KT đã sẵn sàng hệ thống quản trị kho (/admin) để mở bán thêm bất kỳ gói tài khoản AI, Giải trí hay Thiết kế mới nào ngay khi có hàng.",
    },
  ];

  // Dynamically derive category tabs from currently available products
  const availableCategories = React.useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => map.set(p.category, p.categoryLabel));
    return [
      { id: "ALL", label: "Tất cả đang mở bán" },
      ...Array.from(map.entries()).map(([id, label]) => ({ id, label })),
    ];
  }, [products]);

  const filteredProducts =
    activeCategoryTab === "ALL"
      ? products
      : products.filter((p) => p.category === activeCategoryTab);

  return (
    <div className="w-full flex flex-col bg-[#06070a] text-[#f4f7fb]">
      {/* =========================================================================
          1. HERO DISCOVERY SECTION
      ========================================================================== */}
      <section className="relative w-full pt-10 pb-20 px-5 lg:px-16 bg-[#06070a] bg-tech-grid border-b border-[#1e2433] overflow-hidden">
        <div className="absolute inset-0 bg-tech-glow pointer-events-none" />

        <div className="relative max-w-[1312px] mx-auto flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Story Column */}
            <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[100px] bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/30 text-[11px] font-mono font-semibold tracking-wider shadow-[0_0_20px_rgba(0,212,255,0.12)]">
                <Sparkles className="size-3.5 text-[#00d4ff]" />
                <span>SHARING & BUYING — KT DIGITAL ACCOUNTS</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-bold text-[#f4f7fb] leading-[1.14] tracking-tight">
                Nâng cấp Gemini Pro chính chủ.{" "}
                <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-[#00d4ff] via-[#7dd3fc] to-[#f4f7fb] bg-clip-text text-transparent">
                  Tiết kiệm đến 75% chi phí.
                </span>
              </h1>

              <p className="text-[15px] sm:text-[16px] text-[#8b97ae] max-w-xl leading-relaxed">
                Hệ thống cung cấp & chia sẻ tài khoản Google AI Pro (Gemini Pro + 2TB Google One) chính hãng nâng cấp trực tiếp trên Gmail cá nhân. Không cần mật khẩu, bảo hành 1 đổi 1 suốt thời hạn.
              </p>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-6 pt-1 text-[13px] text-[#cbd5e1] font-medium">
                <div className="flex items-center gap-2">
                  <Zap className="size-5 text-[#00d4ff]" />
                  <span>Kích hoạt nhanh 5 - 15 phút</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-emerald-400" />
                  <span>Bảo hành Full Time 1-1</span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgeCheck className="size-5 text-[#00d4ff]" />
                  <span>Không cần mật khẩu Gmail</span>
                </div>
              </div>

              {/* Honest Launch Note */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-[13px] text-[#8b97ae]">
                <Badge variant="brand" size="sm" dot>
                  MỚI KHAI TRƯƠNG
                </Badge>
                <span>
                  Hỗ trợ trực tiếp 1-1 bởi chủ shop & Trợ lý AI CSKH 24/7
                </span>
              </div>
            </div>

            {/* Right Featured Account Spotlight Card */}
            {spotlight && (
              <div className="lg:col-span-5 relative w-full rounded-[16px] overflow-hidden border border-[#252d40] shadow-[0_24px_64px_rgba(0,0,0,0.7)] group bg-[#11141c] flex flex-col">
                <div className="relative h-[245px]">
                  <ServiceArtwork
                    brandCode={spotlight.brandCode}
                    provider={spotlight.provider}
                    accentHex={spotlight.accentHex}
                    category={spotlight.category}
                    image={spotlight.image}
                    size="lg"
                    className="h-full min-h-0"
                  />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
                    <Badge
                      variant="brand"
                      size="md"
                      dot
                      className="backdrop-blur-md bg-[#06070a]/85"
                    >
                      {spotlight.badge ?? "ĐANG MỞ BÁN"}
                    </Badge>
                    <span
                      className={`px-2.5 py-1 rounded-[8px] bg-[#06070a]/85 border border-[#252d40] text-[11px] font-mono ${
                        spotlight.stock > 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {spotlight.stock > 0
                        ? `SẴN ${spotlight.stock} SLOT`
                        : "TẠM HẾT"}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3 border-t border-[#1e2433]">
                  <div className="flex flex-wrap gap-1.5">
                    {spotlight.highlightPerks.map((perk) => (
                      <span
                        key={perk}
                        className="px-2 py-0.5 rounded-[5px] bg-[#0b0e14] border border-[#1e2433] text-[11px] font-mono text-[#cbd5e1]"
                      >
                        {perk}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-lg font-bold text-[#f4f7fb] leading-snug">
                    {spotlight.name}
                  </h3>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1e2433]">
                    <div>
                      {spotlight.originalPrice && (
                        <p className="text-[11px] font-mono text-[#647087] line-through">
                          {formatCurrency(spotlight.originalPrice)}
                        </p>
                      )}
                      <div className="flex items-baseline gap-1 whitespace-nowrap">
                        <span className="text-xl font-mono font-bold text-[#00d4ff]">
                          {formatCurrency(spotlight.price)}
                        </span>
                        <span className="text-[12px] text-[#8b97ae]">/tháng</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={spotlight.stock <= 0}
                        onClick={() => setHeroBuyModalOpen(true)}
                        className="h-9 px-3.5 rounded-[8px] bg-[#00d4ff] hover:bg-[#38e0ff] text-[#031018] text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                      >
                        <ShoppingCart className="size-3.5" />
                        <span>{spotlight.stock > 0 ? "Mua ngay" : "Tạm hết"}</span>
                      </button>
                      <Link
                        href={`/products/${spotlight.id}`}
                        className="h-9 px-3 rounded-[8px] bg-[#0b0e14] hover:bg-[#1a2030] border border-[#252d40] text-[12px] font-semibold text-[#f4f7fb] inline-flex items-center gap-1 transition-colors"
                      >
                        Chi tiết <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Hero 4-Column Search Bar */}
          <div className="w-full bg-[#11141c]/95 backdrop-blur-md rounded-[16px] p-4 sm:p-5 border border-[#232a3c] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
            <form
              onSubmit={handleHeroSearch}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center"
            >
              <div className="flex flex-col text-left px-3.5 py-2.5 bg-[#0b0e14] rounded-[10px] border border-[#1e2433] focus-within:border-[#00d4ff]/60 transition-colors">
                <label
                  htmlFor="hero-keyword"
                  className="text-[10px] font-mono font-bold text-[#647087] uppercase tracking-wider"
                >
                  Tìm gói tài khoản
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Search className="size-4 text-[#00d4ff] shrink-0" />
                  <input
                    id="hero-keyword"
                    type="text"
                    value={heroKeyword}
                    onChange={(e) => setHeroKeyword(e.target.value)}
                    placeholder="Gemini Pro, 2TB Google One..."
                    className="w-full bg-transparent text-[13px] text-[#f4f7fb] placeholder:text-[#647087] outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col text-left px-3.5 py-2.5 bg-[#0b0e14] rounded-[10px] border border-[#1e2433] focus-within:border-[#00d4ff]/60 transition-colors">
                <label
                  htmlFor="hero-category"
                  className="text-[10px] font-mono font-bold text-[#647087] uppercase tracking-wider"
                >
                  Danh mục
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Layers className="size-4 text-[#00d4ff] shrink-0" />
                  <select
                    id="hero-category"
                    value={heroCategory}
                    onChange={(e) => setHeroCategory(e.target.value)}
                    className="w-full bg-transparent text-[13px] text-[#f4f7fb] outline-none cursor-pointer"
                  >
                    <option value="">Tất cả danh mục</option>
                    <option value="AI_TOOLS">Công cụ AI</option>
                    <option value="ENTERTAINMENT">Giải trí & Streaming</option>
                    <option value="DESIGN_WORK">Thiết kế & Văn phòng</option>
                    <option value="DEV_CLOUD">Lập trình & Cloud</option>
                    <option value="SECURITY_VPN">Bảo mật & VPN</option>
                    <option value="EDUCATION">Học tập & Ngoại ngữ</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col text-left px-3.5 py-2.5 bg-[#0b0e14] rounded-[10px] border border-[#1e2433] focus-within:border-[#00d4ff]/60 transition-colors">
                <label
                  htmlFor="hero-plan"
                  className="text-[10px] font-mono font-bold text-[#647087] uppercase tracking-wider"
                >
                  Hình thức tài khoản
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <KeyRound className="size-4 text-[#00d4ff] shrink-0" />
                  <select
                    id="hero-plan"
                    value={heroPlanType}
                    onChange={(e) => setHeroPlanType(e.target.value)}
                    className="w-full bg-transparent text-[13px] text-[#f4f7fb] outline-none cursor-pointer"
                  >
                    <option value="">Mọi hình thức gói</option>
                    <option value="UPGRADE_OWNER">Add Family chính chủ</option>
                    <option value="PRIVATE_ACCOUNT">Cấp Gmail riêng</option>
                    <option value="SHARED_SLOT">Gói dùng chung (Share Slot)</option>
                  </select>
                </div>
              </div>

              <div className="w-full sm:col-span-2 lg:col-span-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-[56px] font-bold text-[14px]"
                  leftIcon={<Search className="size-4" />}
                >
                  Tìm tài khoản ngay
                </Button>
              </div>
            </form>

            <div className="mt-4 pt-3.5 border-t border-[#1e2433] flex flex-wrap items-center gap-2 text-[12px]">
              <span className="text-[#8b97ae] font-medium">Gợi ý nhanh:</span>
              {quickFilters.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="px-2.5 py-1 rounded-[6px] bg-[#0b0e14] text-[#cbd5e1] hover:bg-[#00d4ff]/12 hover:text-[#00d4ff] hover:border-[#00d4ff]/35 transition-colors border border-[#1e2433] font-mono text-[11px]"
                >
                  {q.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. ACTIVE ACCOUNTS SECTION (Adapts cleanly for 1 product or many!)
      ========================================================================== */}
      <section className="py-16 px-5 lg:px-16 bg-[#0b0e14] border-b border-[#1e2433]">
        <div className="max-w-[1312px] mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
                SẢN PHẨM ĐANG MỞ BÁN
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#f4f7fb] tracking-tight">
                Kho tài khoản công nghệ đang có sẵn
              </h2>
              <p className="text-[14px] text-[#8b97ae]">
                Bấm Mua ngay để chọn loại tài khoản (Add Family / Cấp Mail Riêng) và thời hạn 1 / 3 / 6 / 12 tháng
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link href="/products">
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowUpRight className="size-4" />}
                >
                  Xem kho tài khoản ({products.length})
                </Button>
              </Link>
            </div>
          </div>

          {availableCategories.length > 2 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#1e2433]">
              {availableCategories.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategoryTab(tab.id)}
                  className={`px-4 py-2 rounded-[8px] text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                    activeCategoryTab === tab.id
                      ? "bg-[#00d4ff] text-[#031018] shadow-[0_0_18px_rgba(0,212,255,0.25)]"
                      : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb] hover:border-[#2d364c]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {products.length === 0 ? (
            <div className="p-10 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-3">
              <p className="text-[16px] font-bold text-[#f4f7fb]">
                Chưa có sản phẩm nào được mở bán
              </p>
              <p className="text-[13px] text-[#8b97ae]">
                Vào trang Quản trị để thêm sản phẩm và dữ liệu thật của bạn.
              </p>
              <Link href="/admin">
                <Button variant="primary" size="sm">
                  Mở trang Quản trị (/admin)
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          3. 3-STEP INSTANT ACTIVATION PROCESS
      ========================================================================== */}
      <section className="py-16 px-5 lg:px-16 bg-[#06070a] border-b border-[#1e2433]">
        <div className="max-w-[1312px] mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
              QUY TRÌNH TINH GỌN
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f4f7fb]">
              Kích hoạt Gemini Pro chỉ trong 3 bước
            </h2>
            <p className="text-[14px] text-[#8b97ae]">
              An toàn tuyệt đối cho tài khoản Google của bạn — không cần cung cấp mật khẩu
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((st) => (
              <div
                key={st.step}
                className="p-6 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-3.5 relative hover:border-[#00d4ff]/40 transition-colors"
              >
                <div className="size-12 rounded-[10px] bg-[#00d4ff]/12 border border-[#00d4ff]/30 text-[#00d4ff] flex items-center justify-center">
                  <st.icon className="size-6" />
                </div>
                <span className="absolute top-6 right-6 text-2xl font-mono font-bold text-[#1e2433]">
                  {st.step}
                </span>
                <h3 className="text-lg font-bold text-[#f4f7fb]">{st.title}</h3>
                <p className="text-[13px] text-[#8b97ae] leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. SHARING POOL PROMO (Only renders when at least 1 real pool exists)
      ========================================================================== */}
      {featuredPool && (
        <section className="py-16 px-5 lg:px-16 bg-[#0b0e14] border-b border-[#1e2433]">
          <div className="max-w-[1312px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 rounded-[16px] bg-[#11141c] border border-[#252d40] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
              <div className="p-5 border-b border-[#1e2433] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <ServiceArtwork
                    brandCode={featuredPool.brandCode}
                    provider="POOL"
                    accentHex={featuredPool.accentHex}
                    category={featuredPool.category}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold text-[#f4f7fb] truncate">
                      {featuredPool.serviceName}
                    </h3>
                    <p className="text-[12px] font-mono text-[#8b97ae] truncate">
                      {featuredPool.planName}
                    </p>
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  CÒN {featuredPool.totalSlots - featuredPool.filledSlots} SLOT
                </Badge>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#8b97ae]">Tiến độ ghép nhóm</span>
                    <span className="font-mono font-bold text-[#00d4ff]">
                      {featuredPool.filledSlots}/{featuredPool.totalSlots} thành viên
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: featuredPool.totalSlots }).map(
                      (_, idx) => (
                        <div
                          key={idx}
                          className={`h-2.5 rounded-full ${
                            idx < featuredPool.filledSlots
                              ? "bg-[#00d4ff]"
                              : "bg-[#1e2433] border border-dashed border-[#00d4ff]/40"
                          }`}
                        />
                      )
                    )}
                  </div>
                </div>

                <ul className="space-y-2 text-[12px] text-[#cbd5e1]">
                  {featuredPool.rules.map((r) => (
                    <li key={r} className="flex items-start gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-[#1e2433] flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-mono text-[#647087] line-through">
                      Giá gốc: {formatCurrency(featuredPool.retailPrice)}
                    </p>
                    <p className="text-xl font-mono font-bold text-[#00d4ff]">
                      {formatCurrency(featuredPool.pricePerSlot)}
                      <span className="text-[12px] font-normal text-[#8b97ae]">
                        /slot
                      </span>
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => joinSharingPool(featuredPool.id)}
                  >
                    Giữ slot ngay
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[100px] text-[11px] font-mono font-bold uppercase tracking-wider bg-[#00d4ff]/12 text-[#00d4ff] border border-[#00d4ff]/30">
                <Users className="size-3.5" />
                MUA CHUNG & CHIA SẺ SLOT (SHARING POOL)
              </span>

              <h2 className="text-3xl font-bold text-[#f4f7fb] leading-tight">
                Ghép nhóm Gemini Pro Family — Dùng Gmail riêng, tiết kiệm tối đa
              </h2>

              <p className="text-[15px] text-[#8b97ae] leading-relaxed">
                Tham gia nhóm Family do KT bảo trợ để dùng đầy đủ Gemini Pro & chia sẻ dung lượng 2TB với chi phí cực nhẹ. Dữ liệu Drive, ảnh và lịch sử trò chuyện AI tách biệt 100%.
              </p>

              <div className="pt-2">
                <Link href="/sharing">
                  <Button
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRight className="size-4" />}
                  >
                    Xem nhóm Mua chung đang mở
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          5. TRUST & WARRANTY COMMITMENTS
      ========================================================================== */}
      <section className="py-14 px-5 lg:px-16 bg-[#06070a] border-b border-[#1e2433]">
        <div className="max-w-[1312px] mx-auto space-y-8">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
              CAM KẾT AN TÂM TUYỆT ĐỐI
            </span>
            <h2 className="text-2xl font-bold text-[#f4f7fb]">
              Mua tài khoản an tâm cùng KT
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[14px] border border-[#1e2433] bg-[#11141c] space-y-2.5">
              <Zap className="size-7 text-[#00d4ff]" />
              <h3 className="text-base font-bold text-[#f4f7fb]">
                Kích hoạt nhanh, không cần mật khẩu
              </h3>
              <p className="text-[13px] text-[#8b97ae] leading-relaxed">
                Chỉ cần gửi Gmail để nhận lời mời nâng cấp chính chủ, an toàn tuyệt đối cho tài khoản cá nhân.
              </p>
            </div>

            <div className="p-6 rounded-[14px] border border-[#1e2433] bg-[#11141c] space-y-2.5">
              <RefreshCw className="size-7 text-[#00d4ff]" />
              <h3 className="text-base font-bold text-[#f4f7fb]">
                Bảo hành minh bạch từng gói
              </h3>
              <p className="text-[13px] text-[#8b97ae] leading-relaxed">
                Gói Add Family chính chủ được bảo hành Full thời gian 1 đổi 1. Gói Cấp Gmail riêng bao đăng nhập lần đầu (không bảo hành).
              </p>
            </div>

            <div className="p-6 rounded-[14px] border border-[#1e2433] bg-[#11141c] space-y-2.5">
              <ShieldCheck className="size-7 text-[#00d4ff]" />
              <h3 className="text-base font-bold text-[#f4f7fb]">
                Riêng tư dữ liệu 100%
              </h3>
              <p className="text-[13px] text-[#8b97ae] leading-relaxed">
                Toàn bộ tệp Google Drive 2TB, ảnh và lịch sử trò chuyện Gemini chỉ mình bạn truy cập được.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. FAQ ACCORDION
      ========================================================================== */}
      <section className="py-16 px-5 lg:px-16 bg-[#0b0e14] border-b border-[#1e2433]">
        <div className="max-w-[1312px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-2.5">
            <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
              GIẢI ĐÁP NHANH
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f4f7fb]">
              Câu hỏi thường gặp
            </h2>
            <p className="text-[14px] text-[#8b97ae] leading-relaxed">
              Mọi thông tin bạn cần biết về nâng cấp Gemini Pro chính chủ, chia sẻ nhóm và bảo hành.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {faqs.map((f, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={f.q}
                  className="rounded-[12px] border border-[#1e2433] bg-[#11141c] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 flex items-center justify-between text-left gap-4 hover:bg-[#161b26] transition-colors cursor-pointer"
                  >
                    <span className="text-[14px] font-semibold text-[#f4f7fb]">
                      {f.q}
                    </span>
                    {isOpen ? (
                      <Minus className="size-4 text-[#00d4ff] shrink-0" />
                    ) : (
                      <Plus className="size-4 text-[#8b97ae] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 text-[13px] text-[#8b97ae] leading-relaxed border-t border-[#1e2433]">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. BOTTOM CTA BANNER
      ========================================================================== */}
      <section className="relative py-16 px-5 lg:px-16 bg-gradient-to-r from-[#09121c] via-[#0c1d2e] to-[#09121c] border-t border-[#00d4ff]/20">
        <div className="max-w-[1312px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f4f7fb] tracking-tight">
              Sẵn sàng nâng cấp Gemini Pro chính chủ?
            </h2>
            <p className="text-[14px] text-[#94a3b8] max-w-xl">
              Nhập mã <span className="font-mono font-bold text-[#00d4ff]">GEMINIPRO</span> để giảm thêm 12% cho đơn hàng ngay hôm nay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => setHeroBuyModalOpen(true)}
              rightIcon={<ArrowRight className="size-4" />}
            >
              Chọn gói Gemini Pro ngay
            </Button>
            <Link href="/admin">
              <Button variant="outline" size="lg">
                Quản trị & Thêm gói mới
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {spotlight && (
        <QuickBuyModal
          product={spotlight}
          isOpen={heroBuyModalOpen}
          onClose={() => setHeroBuyModalOpen(false)}
        />
      )}
    </div>
  );
}
