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
import { cn, formatCurrency } from "@/lib/utils";
import styles from "./page.module.css";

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
    <div className={styles.page}>
      {/* =========================================================================
          1. HERO DISCOVERY SECTION
      ========================================================================== */}
      <section className={cn(styles.heroSection, "bg-tech-grid")}>
        <div className={cn(styles.heroGlow, "bg-tech-glow")} />

        <div className={styles.heroContainer}>
          <div className={styles.heroGrid}>
            {/* Left Story Column */}
            <div className={styles.heroStory}>
              <div className={styles.heroEyebrow}>
                <Sparkles className={styles.heroEyebrowIcon} />
                <span>SHARING & BUYING — KT DIGITAL ACCOUNTS</span>
              </div>

              <h1 className={styles.heroTitle}>
                Nâng cấp Gemini Pro chính chủ.{" "}
                <br className={styles.heroTitleBreak} />
                <span className={styles.heroTitleAccent}>
                  Tiết kiệm đến 75% chi phí.
                </span>
              </h1>

              <p className={styles.heroSubtitle}>
                Hệ thống cung cấp & chia sẻ tài khoản Google AI Pro (Gemini Pro + 2TB Google One) chính hãng nâng cấp trực tiếp trên Gmail cá nhân. Không cần mật khẩu, bảo hành 1 đổi 1 suốt thời hạn.
              </p>

              {/* Trust Badges */}
              <div className={styles.trustBadges}>
                <div className={styles.trustItem}>
                  <Zap className={styles.trustIconBrand} />
                  <span>Kích hoạt nhanh 5 - 15 phút</span>
                </div>
                <div className={styles.trustItem}>
                  <ShieldCheck className={styles.trustIconSuccess} />
                  <span>Bảo hành Full Time 1-1</span>
                </div>
                <div className={styles.trustItem}>
                  <BadgeCheck className={styles.trustIconBrand} />
                  <span>Không cần mật khẩu Gmail</span>
                </div>
              </div>

              {/* Honest Launch Note */}
              <div className={styles.launchNote}>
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
              <div className={styles.spotlightCard}>
                <div className={styles.spotlightMedia}>
                  <ServiceArtwork
                    brandCode={spotlight.brandCode}
                    provider={spotlight.provider}
                    accentHex={spotlight.accentHex}
                    category={spotlight.category}
                    image={spotlight.image}
                    size="lg"
                    className={styles.spotlightArtwork}
                  />
                  <div className={styles.spotlightMediaOverlay}>
                    <Badge
                      variant="brand"
                      size="md"
                      dot
                      className={styles.spotlightBadge}
                    >
                      {spotlight.badge ?? "ĐANG MỞ BÁN"}
                    </Badge>
                    <span
                      className={cn(
                        styles.stockChip,
                        spotlight.stock > 0 ? styles.stockIn : styles.stockOut
                      )}
                    >
                      {spotlight.stock > 0
                        ? `SẴN ${spotlight.stock} SLOT`
                        : "TẠM HẾT"}
                    </span>
                  </div>
                </div>

                <div className={styles.spotlightBody}>
                  <div className={styles.perkList}>
                    {spotlight.highlightPerks.map((perk) => (
                      <span key={perk} className={styles.perkTag}>
                        {perk}
                      </span>
                    ))}
                  </div>
                  <h3 className={styles.spotlightName}>{spotlight.name}</h3>
                  <div className={styles.spotlightFooter}>
                    <div>
                      {spotlight.originalPrice && (
                        <p className={styles.priceStrike}>
                          {formatCurrency(spotlight.originalPrice)}
                        </p>
                      )}
                      <div className={styles.priceRow}>
                        <span className={styles.priceCurrent}>
                          {formatCurrency(spotlight.price)}
                        </span>
                        <span className={styles.priceUnit}>/tháng</span>
                      </div>
                    </div>
                    <div className={styles.spotlightActions}>
                      <button
                        type="button"
                        disabled={spotlight.stock <= 0}
                        onClick={() => setHeroBuyModalOpen(true)}
                        className={styles.buyNowButton}
                      >
                        <ShoppingCart className={styles.iconSm} />
                        <span>{spotlight.stock > 0 ? "Mua ngay" : "Tạm hết"}</span>
                      </button>
                      <Link
                        href={`/products/${spotlight.id}`}
                        className={styles.detailLink}
                      >
                        Chi tiết <ArrowUpRight className={styles.iconSm} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Hero 4-Column Search Bar */}
          <div className={styles.searchBarShell}>
            <form onSubmit={handleHeroSearch} className={styles.searchForm}>
              <div className={styles.searchField}>
                <label htmlFor="hero-keyword" className={styles.searchLabel}>
                  Tìm gói tài khoản
                </label>
                <div className={styles.searchInputRow}>
                  <Search className={styles.searchFieldIcon} />
                  <input
                    id="hero-keyword"
                    type="text"
                    value={heroKeyword}
                    onChange={(e) => setHeroKeyword(e.target.value)}
                    placeholder="Gemini Pro, 2TB Google One..."
                    className={styles.searchInput}
                  />
                </div>
              </div>

              <div className={styles.searchField}>
                <label htmlFor="hero-category" className={styles.searchLabel}>
                  Danh mục
                </label>
                <div className={styles.searchInputRow}>
                  <Layers className={styles.searchFieldIcon} />
                  <select
                    id="hero-category"
                    value={heroCategory}
                    onChange={(e) => setHeroCategory(e.target.value)}
                    className={styles.searchSelect}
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

              <div className={styles.searchField}>
                <label htmlFor="hero-plan" className={styles.searchLabel}>
                  Hình thức tài khoản
                </label>
                <div className={styles.searchInputRow}>
                  <KeyRound className={styles.searchFieldIcon} />
                  <select
                    id="hero-plan"
                    value={heroPlanType}
                    onChange={(e) => setHeroPlanType(e.target.value)}
                    className={styles.searchSelect}
                  >
                    <option value="">Mọi hình thức gói</option>
                    <option value="UPGRADE_OWNER">Add Family chính chủ</option>
                    <option value="PRIVATE_ACCOUNT">Cấp Gmail riêng</option>
                    <option value="SHARED_SLOT">Gói dùng chung (Share Slot)</option>
                  </select>
                </div>
              </div>

              <div className={styles.searchSubmitWrap}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className={styles.searchSubmitButton}
                  leftIcon={<Search className={styles.iconMd} />}
                >
                  Tìm tài khoản ngay
                </Button>
              </div>
            </form>

            <div className={styles.quickFiltersRow}>
              <span className={styles.quickFiltersLabel}>Gợi ý nhanh:</span>
              {quickFilters.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className={styles.quickFilterChip}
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
      <section className={styles.sectionElevated}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeaderRow}>
            <div className={styles.sectionHeaderStack}>
              <span className={styles.sectionEyebrow}>SẢN PHẨM ĐANG MỞ BÁN</span>
              <h2 className={styles.sectionTitle}>
                Kho tài khoản công nghệ đang có sẵn
              </h2>
              <p className={styles.sectionSubtitle}>
                Bấm Mua ngay để chọn loại tài khoản (Add Family / Cấp Mail Riêng) và thời hạn 1 / 3 / 6 / 12 tháng
              </p>
            </div>

            <div className={styles.sectionActions}>
              <Link href="/products">
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowUpRight className={styles.iconMd} />}
                >
                  Xem kho tài khoản ({products.length})
                </Button>
              </Link>
            </div>
          </div>

          {availableCategories.length > 2 && (
            <div className={styles.categoryTabs}>
              {availableCategories.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategoryTab(tab.id)}
                  className={cn(
                    styles.categoryTab,
                    activeCategoryTab === tab.id && styles.categoryTabActive
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {products.length === 0 ? (
            <div className={styles.emptyCatalog}>
              <p className={styles.emptyCatalogTitle}>
                Chưa có sản phẩm nào được mở bán
              </p>
              <p className={styles.emptyCatalogDesc}>
                Vào trang Quản trị để thêm sản phẩm và dữ liệu thật của bạn.
              </p>
              <Link href="/admin">
                <Button variant="primary" size="sm">
                  Mở trang Quản trị (/admin)
                </Button>
              </Link>
            </div>
          ) : (
            <div className={styles.productGrid}>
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
      <section className={styles.sectionDark}>
        <div className={styles.sectionInnerSpacious}>
          <div className={styles.centeredHeader}>
            <span className={styles.sectionEyebrow}>QUY TRÌNH TINH GỌN</span>
            <h2 className={styles.sectionTitle}>
              Kích hoạt Gemini Pro chỉ trong 3 bước
            </h2>
            <p className={styles.sectionSubtitle}>
              An toàn tuyệt đối cho tài khoản Google của bạn — không cần cung cấp mật khẩu
            </p>
          </div>

          <div className={styles.stepsGrid}>
            {steps.map((st) => (
              <div key={st.step} className={styles.stepCard}>
                <div className={styles.stepIconBox}>
                  <st.icon className={styles.iconLg} />
                </div>
                <span className={styles.stepNumber}>{st.step}</span>
                <h3 className={styles.stepTitle}>{st.title}</h3>
                <p className={styles.stepDesc}>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. SHARING POOL PROMO (Only renders when at least 1 real pool exists)
      ========================================================================== */}
      {featuredPool && (
        <section className={styles.sectionElevated}>
          <div className={styles.poolGrid}>
            <div className={styles.poolCard}>
              <div className={styles.poolCardHeader}>
                <div className={styles.poolIdentity}>
                  <ServiceArtwork
                    brandCode={featuredPool.brandCode}
                    provider="POOL"
                    accentHex={featuredPool.accentHex}
                    category={featuredPool.category}
                    size="sm"
                  />
                  <div className={styles.poolTitleWrap}>
                    <h3 className={styles.poolTitle}>
                      {featuredPool.serviceName}
                    </h3>
                    <p className={styles.poolPlan}>{featuredPool.planName}</p>
                  </div>
                </div>
                <Badge variant="success" size="sm">
                  CÒN {featuredPool.totalSlots - featuredPool.filledSlots} SLOT
                </Badge>
              </div>

              <div className={styles.poolBody}>
                <div className={styles.poolProgressBlock}>
                  <div className={styles.poolProgressHeader}>
                    <span className={styles.poolProgressLabel}>
                      Tiến độ ghép nhóm
                    </span>
                    <span className={styles.poolProgressCount}>
                      {featuredPool.filledSlots}/{featuredPool.totalSlots} thành viên
                    </span>
                  </div>
                  <div className={styles.poolSlotsBar}>
                    {Array.from({ length: featuredPool.totalSlots }).map(
                      (_, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            styles.poolSlot,
                            idx < featuredPool.filledSlots
                              ? styles.poolSlotFilled
                              : styles.poolSlotOpen
                          )}
                        />
                      )
                    )}
                  </div>
                </div>

                <ul className={styles.poolRulesList}>
                  {featuredPool.rules.map((r) => (
                    <li key={r} className={styles.poolRuleItem}>
                      <CheckCircle2 className={styles.poolRuleIcon} />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.poolFooter}>
                  <div>
                    <p className={styles.priceStrike}>
                      Giá gốc: {formatCurrency(featuredPool.retailPrice)}
                    </p>
                    <p className={styles.poolPrice}>
                      {formatCurrency(featuredPool.pricePerSlot)}
                      <span className={styles.poolPriceUnit}>/slot</span>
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

            <div className={styles.poolStory}>
              <span className={styles.poolEyebrow}>
                <Users className={styles.iconSm} />
                MUA CHUNG & CHIA SẺ SLOT (SHARING POOL)
              </span>

              <h2 className={styles.poolHeading}>
                Ghép nhóm Gemini Pro Family — Dùng Gmail riêng, tiết kiệm tối đa
              </h2>

              <p className={styles.poolDesc}>
                Tham gia nhóm Family do KT bảo trợ để dùng đầy đủ Gemini Pro & chia sẻ dung lượng 2TB với chi phí cực nhẹ. Dữ liệu Drive, ảnh và lịch sử trò chuyện AI tách biệt 100%.
              </p>

              <div className={styles.poolCtaWrap}>
                <Link href="/sharing">
                  <Button
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRight className={styles.iconMd} />}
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
      <section className={styles.sectionCompact}>
        <div className={styles.sectionInner}>
          <div className={styles.trustHeader}>
            <span className={styles.sectionEyebrow}>
              CAM KẾT AN TÂM TUYỆT ĐỐI
            </span>
            <h2 className={styles.trustSectionHeading}>
              Mua tài khoản an tâm cùng KT
            </h2>
          </div>

          <div className={styles.trustGrid}>
            <div className={styles.trustCard}>
              <Zap className={styles.trustCardIcon} />
              <h3 className={styles.trustCardTitle}>
                Kích hoạt nhanh, không cần mật khẩu
              </h3>
              <p className={styles.trustCardDesc}>
                Chỉ cần gửi Gmail để nhận lời mời nâng cấp chính chủ, an toàn tuyệt đối cho tài khoản cá nhân.
              </p>
            </div>

            <div className={styles.trustCard}>
              <RefreshCw className={styles.trustCardIcon} />
              <h3 className={styles.trustCardTitle}>
                Bảo hành minh bạch từng gói
              </h3>
              <p className={styles.trustCardDesc}>
                Gói Add Family chính chủ được bảo hành Full thời gian 1 đổi 1. Gói Cấp Gmail riêng bao đăng nhập lần đầu (không bảo hành).
              </p>
            </div>

            <div className={styles.trustCard}>
              <ShieldCheck className={styles.trustCardIcon} />
              <h3 className={styles.trustCardTitle}>Riêng tư dữ liệu 100%</h3>
              <p className={styles.trustCardDesc}>
                Toàn bộ tệp Google Drive 2TB, ảnh và lịch sử trò chuyện Gemini chỉ mình bạn truy cập được.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. FAQ ACCORDION
      ========================================================================== */}
      <section className={styles.sectionElevated}>
        <div className={styles.faqGrid}>
          <div className={styles.faqIntro}>
            <span className={styles.sectionEyebrow}>GIẢI ĐÁP NHANH</span>
            <h2 className={styles.sectionTitle}>Câu hỏi thường gặp</h2>
            <p className={styles.faqDesc}>
              Mọi thông tin bạn cần biết về nâng cấp Gemini Pro chính chủ, chia sẻ nhóm và bảo hành.
            </p>
          </div>

          <div className={styles.faqList}>
            {faqs.map((f, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={f.q} className={styles.faqItem}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className={styles.faqTrigger}
                  >
                    <span className={styles.faqQuestion}>{f.q}</span>
                    {isOpen ? (
                      <Minus className={styles.faqIconOpen} />
                    ) : (
                      <Plus className={styles.faqIconClosed} />
                    )}
                  </button>
                  {isOpen && <div className={styles.faqAnswer}>{f.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. BOTTOM CTA BANNER
      ========================================================================== */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaText}>
            <h2 className={styles.sectionTitle}>
              Sẵn sàng nâng cấp Gemini Pro chính chủ?
            </h2>
            <p className={styles.ctaDesc}>
              Nhập mã <span className={styles.ctaPromoCode}>GEMINIPRO</span> để giảm thêm 12% cho đơn hàng ngay hôm nay.
            </p>
          </div>

          <div className={styles.ctaActions}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => setHeroBuyModalOpen(true)}
              rightIcon={<ArrowRight className={styles.iconMd} />}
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
