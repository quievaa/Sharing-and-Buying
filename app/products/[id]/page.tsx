"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronRight,
  Star,
  Heart,
  ShoppingCart,
  Zap,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Plus,
  Minus,
  Users,
  KeyRound,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import type { AccountPlanType } from "@/types/store";
import {
  calcDiscountPercent,
  cn,
  formatCurrency,
  getAccountTypeLabel,
  getDeliveryLabel,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/store/product-card";
import { ServiceArtwork } from "@/components/store/service-artwork";
import styles from "./page.module.css";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params?.id ?? "");
  const {
    products,
    orders,
    wishlist,
    toggleWishlist,
    addToCart,
    addProductReview,
    currentUser,
  } = useStore();

  const product = products.find((p) => p.id === productId);

  const availablePlanTypes = React.useMemo(() => {
    if (!product) return [] as AccountPlanType[];
    const list: AccountPlanType[] = [];
    product.variants.forEach((v) => {
      const t = v.planType ?? product.accountType;
      if (!list.includes(t)) list.push(t);
    });
    return list;
  }, [product]);

  const [selectedPlanType, setSelectedPlanType] =
    React.useState<AccountPlanType>(
      availablePlanTypes[0] ?? product?.accountType ?? "UPGRADE_OWNER"
    );

  const planDurationVariants = React.useMemo(() => {
    if (!product) return [];
    return product.variants.filter(
      (v) => (v.planType ?? product.accountType) === selectedPlanType
    );
  }, [product, selectedPlanType]);

  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(
    planDurationVariants[0]?.id ?? product?.variants[0]?.id ?? ""
  );
  const [upgradeEmail, setUpgradeEmail] = React.useState(
    currentUser?.email ?? ""
  );
  const [quantity, setQuantity] = React.useState(1);
  const [reviewAuthor, setReviewAuthor] = React.useState(
    currentUser?.fullName ?? ""
  );
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState("");

  React.useEffect(() => {
    if (!planDurationVariants.some((v) => v.id === selectedVariantId)) {
      setSelectedVariantId(planDurationVariants[0]?.id ?? "");
    }
  }, [planDurationVariants, selectedVariantId]);

  if (!product) {
    return (
      <div className={styles.notFoundState}>
        <h1 className={styles.notFoundTitle}>Không tìm thấy gói tài khoản</h1>
        <Link href="/products">
          <Button variant="primary">Quay lại kho tài khoản</Button>
        </Link>
      </div>
    );
  }

  const activeVariant =
    planDurationVariants.find((v) => v.id === selectedVariantId) ??
    planDurationVariants[0] ??
    product.variants[0];

  const isFav = wishlist.includes(product.id);
  const effectivePlanType = activeVariant.planType ?? product.accountType;
  const planMeta = getAccountTypeLabel(effectivePlanType);
  const effectiveWarranty =
    activeVariant.hasWarranty !== undefined
      ? activeVariant.hasWarranty
      : product.hasWarranty !== false;
  const effectiveNeedsEmail =
    activeVariant.requiresUpgradeEmail !== undefined
      ? activeVariant.requiresUpgradeEmail
      : Boolean(product.requiresUpgradeEmail);
  const effectiveDelivery = activeVariant.deliveryMode ?? product.deliveryMode;
  const effectiveImage = activeVariant.image ?? product.image;
  const effectiveWarrantyNote =
    activeVariant.warrantyNote ?? product.warrantyNote;

  const discount = calcDiscountPercent(
    activeVariant.price,
    activeVariant.originalPrice
  );

  const fallbackRelated = products
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  function handleBuyNow() {
    if (!product) return;
    addToCart(product.id, {
      variantId: activeVariant.id,
      quantity,
      upgradeEmail: effectiveNeedsEmail
        ? upgradeEmail.trim() || undefined
        : undefined,
      openDrawer: false,
    });
    router.push("/checkout");
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <Link href="/" className={styles.breadcrumbLink}>
            Trang chủ
          </Link>
          <ChevronRight className={styles.breadcrumbChevron} />
          <Link href="/products" className={styles.breadcrumbLink}>
            Kho tài khoản
          </Link>
          <ChevronRight className={styles.breadcrumbChevron} />
          <span className={styles.breadcrumbCurrent}>{product.name}</span>
        </nav>

        {/* Main Split Grid */}
        <div className={styles.mainGrid}>
          {/* Left Artwork + Rules */}
          <div className={styles.leftColumn}>
            <div className={styles.artworkCard}>
              <ServiceArtwork
                brandCode={product.brandCode}
                provider={product.provider}
                accentHex={product.accentHex}
                category={product.category}
                image={effectiveImage}
                size="lg"
                className={styles.artwork}
              />
              <div className={styles.badgeOverlay}>
                <Badge
                  variant={planMeta.variant}
                  size="md"
                  className={styles.badgePlan}
                >
                  {planMeta.label}
                </Badge>
                {effectiveWarranty ? (
                  <Badge
                    variant="success"
                    size="md"
                    className={styles.badgeWarranty}
                  >
                    Có BH Full Time
                  </Badge>
                ) : (
                  <Badge
                    variant="warning"
                    size="md"
                    className={styles.badgeNoWarranty}
                  >
                    Không bảo hành
                  </Badge>
                )}
              </div>
            </div>

            {/* Rules */}
            <div className={styles.rulesCard}>
              <div className={styles.rulesHeader}>
                <AlertTriangle className={styles.rulesIcon} />
                <span>Lưu ý quan trọng khi sử dụng</span>
              </div>
              <ul className={styles.rulesList}>
                {product.rules.map((r) => (
                  <li key={r} className={styles.rulesItem}>
                    <span className={styles.rulesBullet}>•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Configurator & Checkout */}
          <div className={styles.rightColumn}>
            <div className={styles.productIntro}>
              <div className={styles.metaRow}>
                <span className={styles.providerMeta}>
                  {product.provider} • {product.categoryLabel}
                </span>
                <div className={styles.ratingRow}>
                  {product.reviewCount > 0 ? (
                    <>
                      <Star className={styles.ratingStar} />
                      <span className={styles.ratingValue}>
                        {product.rating.toFixed(1)}
                      </span>
                      <span className={styles.ratingMuted}>
                        ({product.reviewCount} đánh giá
                        {product.soldCount > 0
                          ? ` • Đã bán ${product.soldCount}`
                          : ""}
                        )
                      </span>
                    </>
                  ) : (
                    <span className={styles.ratingMuted}>
                      Chưa có đánh giá
                      {product.soldCount > 0
                        ? ` • Đã bán ${product.soldCount}`
                        : " • Sản phẩm mới mở bán"}
                    </span>
                  )}
                </div>
              </div>

              <h1 className={styles.productTitle}>{product.name}</h1>

              <p className={styles.productDesc}>{product.description}</p>
            </div>

            {/* Price Card */}
            <div className={styles.priceCard}>
              <div className={styles.priceRow}>
                <span className={styles.priceCurrent}>
                  {formatCurrency(activeVariant.price)}
                </span>
                {activeVariant.originalPrice &&
                  activeVariant.originalPrice > activeVariant.price && (
                    <>
                      <span className={styles.priceOriginal}>
                        {formatCurrency(activeVariant.originalPrice)}
                      </span>
                      <Badge variant="error" size="sm">
                        TIẾT KIỆM {discount}%
                      </Badge>
                    </>
                  )}
              </div>
              <p className={styles.deliveryMeta}>
                {getDeliveryLabel(effectiveDelivery)} •{" "}
                {effectiveWarranty ? (
                  <span className={styles.warrantyHighlight}>
                    Có bảo hành 1 đổi 1 toàn thời gian
                  </span>
                ) : (
                  <span className={styles.noWarrantyHighlight}>
                    Không bảo hành (bao đăng nhập lần đầu)
                  </span>
                )}
              </p>
            </div>

            {/* STEP 1: Choose Plan Type (Add Family vs Cấp Mail Riêng) */}
            {availablePlanTypes.length > 1 && (
              <div className={styles.stepSection}>
                <p className={styles.stepLabel}>1. Chọn loại tài khoản</p>
                <div className={styles.planGrid}>
                  {availablePlanTypes.map((pt) => {
                    const sample = product.variants.find(
                      (v) => (v.planType ?? product.accountType) === pt
                    );
                    const active = selectedPlanType === pt;
                    const isFamily = pt === "UPGRADE_OWNER";

                    return (
                      <button
                        key={pt}
                        type="button"
                        onClick={() => setSelectedPlanType(pt)}
                        className={cn(
                          styles.planButton,
                          active && styles.planButtonActive
                        )}
                      >
                        <div className={styles.planHeader}>
                          <span className={styles.planName}>
                            {isFamily ? (
                              <Users className={styles.planIconFamily} />
                            ) : (
                              <KeyRound className={styles.planIconKey} />
                            )}
                            {sample?.planLabel ??
                              (isFamily
                                ? "Add Family Chính Chủ"
                                : "Tài khoản mail cấp riêng")}
                          </span>
                          {sample?.hasWarranty === false ? (
                            <Badge variant="warning" size="sm">
                              Không BH
                            </Badge>
                          ) : (
                            <Badge variant="success" size="sm">
                              Có BH
                            </Badge>
                          )}
                        </div>
                        <p className={styles.planDesc}>
                          {isFamily
                            ? "Dùng thẳng Gmail của bạn (không cần mật khẩu), bảo hành trọn kỳ hạn."
                            : "Shop cấp Gmail mới (Email + Pass) giao tự động 30s, không bảo hành."}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: Choose Duration (1 / 3 / 6 / 12 Tháng) */}
            <div className={styles.stepSection}>
              <p className={styles.stepLabel}>
                {availablePlanTypes.length > 1
                  ? "2. Chọn thời hạn sử dụng (1 / 3 / 6 / 12 tháng)"
                  : "1. Chọn thời hạn sử dụng"}
              </p>
              <div className={styles.durationGrid}>
                {planDurationVariants.map((v) => {
                  const active = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={cn(
                        styles.durationButton,
                        active && styles.durationButtonActive
                      )}
                    >
                      <div className={styles.durationHeader}>
                        <p className={styles.durationLabel}>
                          {v.durationLabel ?? `${v.months} Tháng`}
                        </p>
                        {v.saveBadge && (
                          <Badge
                            variant="success"
                            size="sm"
                            className={styles.saveBadge}
                          >
                            {v.saveBadge}
                          </Badge>
                        )}
                      </div>
                      <p className={styles.durationPrice}>
                        {formatCurrency(v.price)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 3: Upgrade Email (only for Add Family) */}
            {effectiveNeedsEmail && (
              <div className={styles.upgradeEmailBox}>
                <Input
                  label="3. Gmail cần Add Family chính chủ (Không cần mật khẩu)"
                  type="email"
                  value={upgradeEmail}
                  onChange={(e) => setUpgradeEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  leftIcon={<Mail className={styles.mailIcon} />}
                  helperText="Hệ thống gửi lời mời tham gia nhóm Google Family trực tiếp vào hộp thư Gmail này."
                />
              </div>
            )}

            {/* Quantity & Buttons */}
            <div className={styles.purchaseSection}>
              <div className={styles.quantityRow}>
                <span className={styles.quantityLabel}>Số lượng:</span>
                <div className={styles.quantityStepper}>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className={styles.stepperButton}
                  >
                    <Minus className={styles.stepperIcon} />
                  </button>
                  <span className={styles.quantityValue}>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 1, q + 1))
                    }
                    className={styles.stepperButton}
                  >
                    <Plus className={styles.stepperIcon} />
                  </button>
                </div>
                <span className={styles.stockMeta}>
                  Sẵn sàng kích hoạt ({product.stock} slot)
                </span>
              </div>

              <div className={styles.actionRow}>
                <Button
                  variant="primary"
                  size="lg"
                  className={styles.actionButton}
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  leftIcon={<Zap className={styles.actionIcon} />}
                >
                  Mua ngay ({formatCurrency(activeVariant.price * quantity)})
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className={styles.actionButton}
                  disabled={product.stock <= 0}
                  onClick={() =>
                    addToCart(product.id, {
                      variantId: activeVariant.id,
                      quantity,
                      upgradeEmail: effectiveNeedsEmail
                        ? upgradeEmail.trim() || undefined
                        : undefined,
                      openDrawer: true,
                    })
                  }
                  leftIcon={<ShoppingCart className={styles.actionIcon} />}
                >
                  Thêm vào giỏ
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className={styles.wishlistButton}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Yêu thích"
                >
                  <Heart
                    className={cn(
                      styles.wishlistIcon,
                      isFav && styles.wishlistIconActive
                    )}
                  />
                </Button>
              </div>
            </div>

            {/* Features & Dynamic Warranty Banner */}
            <div className={styles.featuresCard}>
              <h2 className={styles.featuresTitle}>Quyền lợi gói Gemini Pro</h2>
              <ul className={styles.featuresList}>
                {product.features.map((feat) => (
                  <li key={feat} className={styles.featureItem}>
                    <CheckCircle2 className={styles.featureIcon} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              {effectiveWarranty ? (
                <div
                  className={cn(
                    styles.warrantyBanner,
                    styles.warrantyBannerSuccess
                  )}
                >
                  <ShieldCheck className={styles.warrantyBannerIcon} />
                  <span>{effectiveWarrantyNote}</span>
                </div>
              ) : (
                <div
                  className={cn(
                    styles.warrantyBanner,
                    styles.warrantyBannerWarning
                  )}
                >
                  <AlertTriangle className={styles.warrantyBannerIcon} />
                  <span>{effectiveWarrantyNote}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Real Customer Reviews Section */}
        <section className={styles.reviewsSection}>
          <div className={styles.reviewsHeader}>
            <div>
              <h2 className={styles.reviewsTitle}>
                Đánh giá từ khách hàng ({product.reviewCount})
              </h2>
              <p className={styles.reviewsSubtitle}>
                Mọi đánh giá được hiển thị minh bạch sau khi khách trải nghiệm dịch vụ.
              </p>
            </div>
            {product.reviewCount > 0 && (
              <Badge variant="success" size="md">
                {product.rating.toFixed(1)} / 5.0 SAO
              </Badge>
            )}
          </div>

          <div className={styles.reviewsGrid}>
            {/* Write Review Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reviewComment.trim()) return;
                const hasBought = orders.some((o) =>
                  o.items.some((i) => i.productId === product.id)
                );
                addProductReview(product.id, {
                  author: reviewAuthor.trim() || "Khách hàng KT",
                  role: hasBought ? "Khách đã mua hàng" : "Thành viên KT",
                  rating: reviewRating,
                  comment: reviewComment.trim(),
                  verifiedPurchase: hasBought,
                });
                setReviewComment("");
              }}
              className={styles.reviewForm}
            >
              <h3 className={styles.reviewFormTitle}>Viết đánh giá của bạn</h3>

              <div className={styles.ratingPicker}>
                <span className={styles.ratingPickerLabel}>Chọn số sao</span>
                <div className={styles.ratingStarsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReviewRating(s)}
                      className={styles.starButton}
                      aria-label={`${s} sao`}
                    >
                      <Star
                        className={cn(
                          styles.starIcon,
                          s <= reviewRating && styles.starIconActive
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Tên hiển thị"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="Tên của bạn"
              />

              <div className={styles.textareaField}>
                <label className={styles.textareaLabel}>
                  Nhận xét trải nghiệm
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm nâng cấp Gemini Pro, tốc độ hỗ trợ..."
                  className={styles.textareaInput}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                className={styles.submitButton}
              >
                Gửi đánh giá
              </Button>
            </form>

            {/* Reviews List */}
            <div className={styles.reviewsList}>
              {product.reviews.length === 0 ? (
                <div className={styles.emptyReviews}>
                  <p className={styles.emptyReviewsTitle}>
                    Chưa có đánh giá nào cho sản phẩm này
                  </p>
                  <p className={styles.emptyReviewsSubtitle}>
                    Hãy là người đầu tiên gửi đánh giá sau khi trải nghiệm gói Gemini Pro!
                  </p>
                </div>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className={styles.reviewCard}>
                    <div className={styles.reviewCardHeader}>
                      <div>
                        <p className={styles.reviewAuthor}>{rev.author}</p>
                        <p className={styles.reviewRole}>{rev.role}</p>
                      </div>
                      <div className={styles.reviewStars}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className={styles.reviewStarSmall} />
                        ))}
                      </div>
                    </div>
                    <p className={styles.reviewComment}>
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <div className={styles.reviewFooter}>
                      {rev.verifiedPurchase && (
                        <span className={styles.verifiedBadge}>
                          <CheckCircle2 className={styles.verifiedIcon} />
                          Đã mua hàng
                        </span>
                      )}
                      <span>{rev.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related */}
        {fallbackRelated.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.relatedTitle}>
              Tài khoản tương tự được mua kèm nhiều nhất
            </h2>
            <div className={styles.relatedGrid}>
              {fallbackRelated.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
