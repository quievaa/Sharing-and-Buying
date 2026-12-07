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
  formatCurrency,
  getAccountTypeLabel,
  getDeliveryLabel,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/store/product-card";
import { ServiceArtwork } from "@/components/store/service-artwork";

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
      <div className="min-h-[70vh] bg-[#06070a] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#f4f7fb]">
          Không tìm thấy gói tài khoản
        </h1>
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
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-8 px-5 lg:px-12">
      <div className="max-w-[1312px] mx-auto space-y-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[12px] text-[#8b97ae] flex-wrap">
          <Link href="/" className="hover:text-[#00d4ff]">
            Trang chủ
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/products" className="hover:text-[#00d4ff]">
            Kho tài khoản
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-[#f4f7fb] font-medium truncate">
            {product.name}
          </span>
        </nav>

        {/* Main Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Artwork + Rules */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[16px] overflow-hidden border border-[#232a3c] bg-[#11141c] relative">
              <ServiceArtwork
                brandCode={product.brandCode}
                provider={product.provider}
                accentHex={product.accentHex}
                category={product.category}
                image={effectiveImage}
                size="lg"
                className="min-h-[340px]"
              />
              <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
                <Badge
                  variant={planMeta.variant}
                  size="md"
                  className="bg-[#06070a]/85 backdrop-blur-md"
                >
                  {planMeta.label}
                </Badge>
                {effectiveWarranty ? (
                  <Badge
                    variant="success"
                    size="md"
                    className="bg-emerald-500/20 backdrop-blur-md"
                  >
                    Có BH Full Time
                  </Badge>
                ) : (
                  <Badge
                    variant="warning"
                    size="md"
                    className="bg-amber-500/20 backdrop-blur-md"
                  >
                    Không bảo hành
                  </Badge>
                )}
              </div>
            </div>

            {/* Rules */}
            <div className="p-5 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-bold text-amber-400">
                <AlertTriangle className="size-4" />
                <span>Lưu ý quan trọng khi sử dụng</span>
              </div>
              <ul className="space-y-2 text-[13px] text-[#94a3b8]">
                {product.rules.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="text-[#00d4ff] mt-0.5">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Configurator & Checkout */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-[#00d4ff]">
                  {product.provider} • {product.categoryLabel}
                </span>
                <div className="flex items-center gap-1.5 text-[12px] font-mono">
                  {product.reviewCount > 0 ? (
                    <>
                      <Star className="size-4 text-amber-400 fill-amber-400" />
                      <span className="font-bold text-[#f4f7fb]">
                        {product.rating.toFixed(1)}
                      </span>
                      <span className="text-[#8b97ae]">
                        ({product.reviewCount} đánh giá
                        {product.soldCount > 0
                          ? ` • Đã bán ${product.soldCount}`
                          : ""}
                        )
                      </span>
                    </>
                  ) : (
                    <span className="text-[#8b97ae]">
                      Chưa có đánh giá
                      {product.soldCount > 0
                        ? ` • Đã bán ${product.soldCount}`
                        : " • Sản phẩm mới mở bán"}
                    </span>
                  )}
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#f4f7fb] leading-tight">
                {product.name}
              </h1>

              <p className="text-[14px] text-[#94a3b8] leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Price Card */}
            <div className="p-5 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-2">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl font-mono font-bold text-[#00d4ff]">
                  {formatCurrency(activeVariant.price)}
                </span>
                {activeVariant.originalPrice &&
                  activeVariant.originalPrice > activeVariant.price && (
                    <>
                      <span className="text-[15px] font-mono text-[#647087] line-through">
                        {formatCurrency(activeVariant.originalPrice)}
                      </span>
                      <Badge variant="error" size="sm">
                        TIẾT KIỆM {discount}%
                      </Badge>
                    </>
                  )}
              </div>
              <p className="text-[12px] text-[#8b97ae]">
                {getDeliveryLabel(effectiveDelivery)} •{" "}
                {effectiveWarranty ? (
                  <span className="text-emerald-400 font-medium">
                    Có bảo hành 1 đổi 1 toàn thời gian
                  </span>
                ) : (
                  <span className="text-amber-400 font-medium">
                    Không bảo hành (bao đăng nhập lần đầu)
                  </span>
                )}
              </p>
            </div>

            {/* STEP 1: Choose Plan Type (Add Family vs Cấp Mail Riêng) */}
            {availablePlanTypes.length > 1 && (
              <div className="space-y-2.5">
                <p className="text-[12px] font-mono font-bold uppercase tracking-wider text-[#8b97ae]">
                  1. Chọn loại tài khoản
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        className={`p-4 rounded-[12px] border text-left transition-all cursor-pointer space-y-1.5 ${
                          active
                            ? "border-[#00d4ff] bg-[#00d4ff]/10 shadow-[0_0_24px_rgba(0,212,255,0.1)]"
                            : "border-[#1e2433] bg-[#11141c] hover:border-[#2d364c]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-[14px] font-bold text-[#f4f7fb]">
                            {isFamily ? (
                              <Users className="size-4 text-[#00d4ff]" />
                            ) : (
                              <KeyRound className="size-4 text-emerald-400" />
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
                        <p className="text-[12px] text-[#8b97ae]">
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
            <div className="space-y-2.5">
              <p className="text-[12px] font-mono font-bold uppercase tracking-wider text-[#8b97ae]">
                {availablePlanTypes.length > 1
                  ? "2. Chọn thời hạn sử dụng (1 / 3 / 6 / 12 tháng)"
                  : "1. Chọn thời hạn sử dụng"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {planDurationVariants.map((v) => {
                  const active = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`p-3.5 rounded-[10px] border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        active
                          ? "border-[#00d4ff] bg-[#00d4ff]/12 text-[#f4f7fb]"
                          : "border-[#1e2433] bg-[#11141c] text-[#94a3b8] hover:border-[#2d364c]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-[13px] font-bold text-[#f4f7fb]">
                          {v.durationLabel ?? `${v.months} Tháng`}
                        </p>
                        {v.saveBadge && (
                          <Badge
                            variant="success"
                            size="sm"
                            className="text-[10px] px-1.5"
                          >
                            {v.saveBadge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-[14px] font-mono font-bold text-[#00d4ff]">
                        {formatCurrency(v.price)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 3: Upgrade Email (only for Add Family) */}
            {effectiveNeedsEmail && (
              <div className="p-4 rounded-[12px] bg-[#0b0e14] border border-[#00d4ff]/30 space-y-2">
                <Input
                  label="3. Gmail cần Add Family chính chủ (Không cần mật khẩu)"
                  type="email"
                  value={upgradeEmail}
                  onChange={(e) => setUpgradeEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  leftIcon={<Mail className="size-4 text-[#00d4ff]" />}
                  helperText="Hệ thống gửi lời mời tham gia nhóm Google Family trực tiếp vào hộp thư Gmail này."
                />
              </div>
            )}

            {/* Quantity & Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-4">
                <span className="text-[13px] text-[#8b97ae]">Số lượng:</span>
                <div className="inline-flex items-center rounded-[8px] border border-[#232a3c] bg-[#11141c]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="size-10 flex items-center justify-center text-[#cbd5e1] hover:text-[#00d4ff] cursor-pointer"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-10 text-center font-mono font-bold text-[#f4f7fb]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 1, q + 1))
                    }
                    className="size-10 flex items-center justify-center text-[#cbd5e1] hover:text-[#00d4ff] cursor-pointer"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <span className="text-[12px] font-mono text-emerald-400">
                  Sẵn sàng kích hoạt ({product.stock} slot)
                </span>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  className="flex-1"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  leftIcon={<Zap className="size-4.5" />}
                >
                  Mua ngay ({formatCurrency(activeVariant.price * quantity)})
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="flex-1"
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
                  leftIcon={<ShoppingCart className="size-4.5" />}
                >
                  Thêm vào giỏ
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="px-4"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Yêu thích"
                >
                  <Heart
                    className={`size-5 ${
                      isFav ? "fill-rose-500 text-rose-500" : ""
                    }`}
                  />
                </Button>
              </div>
            </div>

            {/* Features & Dynamic Warranty Banner */}
            <div className="p-5 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-4">
              <h2 className="text-[15px] font-bold text-[#f4f7fb]">
                Quyền lợi gói Gemini Pro
              </h2>
              <ul className="space-y-2.5 text-[13px] text-[#cbd5e1]">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-[#00d4ff] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              {effectiveWarranty ? (
                <div className="pt-3 border-t border-[#1e2433] flex items-start gap-2.5 text-[12px] text-emerald-400">
                  <ShieldCheck className="size-4.5 shrink-0 mt-0.5" />
                  <span>{effectiveWarrantyNote}</span>
                </div>
              ) : (
                <div className="pt-3 border-t border-[#1e2433] flex items-start gap-2.5 text-[12px] text-amber-400">
                  <AlertTriangle className="size-4.5 shrink-0 mt-0.5" />
                  <span>{effectiveWarrantyNote}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Real Customer Reviews Section */}
        <section className="space-y-6 pt-6 border-t border-[#1e2433]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#f4f7fb]">
                Đánh giá từ khách hàng ({product.reviewCount})
              </h2>
              <p className="text-[13px] text-[#8b97ae]">
                Mọi đánh giá được hiển thị minh bạch sau khi khách trải nghiệm dịch vụ.
              </p>
            </div>
            {product.reviewCount > 0 && (
              <Badge variant="success" size="md">
                {product.rating.toFixed(1)} / 5.0 SAO
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
              className="lg:col-span-5 bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-4"
            >
              <h3 className="text-[15px] font-bold text-[#f4f7fb]">
                Viết đánh giá của bạn
              </h3>

              <div className="space-y-1.5">
                <span className="text-[12px] text-[#8b97ae]">Chọn số sao</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReviewRating(s)}
                      className="p-1 cursor-pointer"
                      aria-label={`${s} sao`}
                    >
                      <Star
                        className={`size-6 transition-colors ${
                          s <= reviewRating
                            ? "text-amber-400 fill-amber-400"
                            : "text-[#334155]"
                        }`}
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

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#cbd5e1]">
                  Nhận xét trải nghiệm
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm nâng cấp Gemini Pro, tốc độ hỗ trợ..."
                  className="w-full p-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[13px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff]"
                />
              </div>

              <Button type="submit" variant="primary" size="sm" className="w-full">
                Gửi đánh giá
              </Button>
            </form>

            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-3">
              {product.reviews.length === 0 ? (
                <div className="p-8 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-1.5">
                  <p className="text-[14px] font-semibold text-[#f4f7fb]">
                    Chưa có đánh giá nào cho sản phẩm này
                  </p>
                  <p className="text-[13px] text-[#8b97ae]">
                    Hãy là người đầu tiên gửi đánh giá sau khi trải nghiệm gói Gemini Pro!
                  </p>
                </div>
              ) : (
                product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-bold text-[#f4f7fb]">
                          {rev.author}
                        </p>
                        <p className="text-[11px] text-[#8b97ae]">{rev.role}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="size-3.5 text-amber-400 fill-amber-400"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[13px] text-[#cbd5e1] leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#647087]">
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="size-3.5" />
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
          <section className="space-y-5 pt-6 border-t border-[#1e2433]">
            <h2 className="text-xl font-bold text-[#f4f7fb]">
              Tài khoản tương tự được mua kèm nhiều nhất
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
