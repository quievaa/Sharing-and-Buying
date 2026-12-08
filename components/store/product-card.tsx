"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, ArrowUpRight, Zap } from "lucide-react";
import type { DigitalProduct } from "@/types/store";
import {
  calcDiscountPercent,
  cn,
  formatCurrency,
  getAccountTypeLabel,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";
import { QuickBuyModal } from "@/components/store/quick-buy-modal";
import { useStore } from "@/context/store-context";
import styles from "./product-card.module.css";

interface ProductCardProps {
  product: DigitalProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { wishlist, toggleWishlist } = useStore();
  const [quickBuyOpen, setQuickBuyOpen] = React.useState(false);

  const isFav = wishlist.includes(product.id);
  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const planBadge = getAccountTypeLabel(product.accountType);

  const hasMultiPlan = React.useMemo(() => {
    const types = new Set(
      product.variants.map((v) => v.planType ?? product.accountType)
    );
    return types.size > 1;
  }, [product]);

  return (
    <>
      <div className={cn(styles.card, "group")}>
        <Link href={`/products/${product.id}`} className={styles.artworkLink}>
          <ServiceArtwork
            brandCode={product.brandCode}
            provider={product.provider}
            accentHex={product.accentHex}
            category={product.category}
            image={product.image}
            size="md"
          />

          <div className={styles.topBadges}>
            {hasMultiPlan ? (
              <Badge variant="brand" size="sm" className={styles.badgeDark}>
                Add Family & Cấp Mail
              </Badge>
            ) : (
              <>
                <Badge
                  variant={planBadge.variant}
                  size="sm"
                  className={styles.badgeDark}
                >
                  {planBadge.shortLabel}
                </Badge>
                {product.hasWarranty === false ? (
                  <Badge variant="warning" size="sm" className={styles.badgeWarning}>
                    Không BH
                  </Badge>
                ) : (
                  <Badge variant="success" size="sm" className={styles.badgeSuccess}>
                    Có BH
                  </Badge>
                )}
              </>
            )}
            {discount > 0 && (
              <Badge variant="error" size="sm" className={styles.badgeError}>
                -{discount}%
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Lưu yêu thích"
            className={styles.wishlistButton}
          >
            <Heart className={cn(styles.heartIcon, isFav && styles.heartActive)} />
          </button>

          <div className={styles.bottomOverlay}>
            <div className={styles.ratingChip}>
              {product.reviewCount > 0 ? (
                <>
                  <Star className={styles.starIcon} />
                  <span className={styles.ratingValue}>
                    {product.rating.toFixed(1)}
                  </span>
                </>
              ) : (
                <span className={styles.mutedText}>Chưa có đánh giá</span>
              )}
              {product.soldCount > 0 && (
                <span className={styles.subtleText}>
                  • Đã bán {product.soldCount}
                </span>
              )}
            </div>

            <span className={styles.durationChip}>
              <Zap className={styles.zapIcon} />
              1-12T
            </span>
          </div>
        </Link>

        <div className={styles.body}>
          <div className={styles.metaBlock}>
            <div className={styles.categoryRow}>
              <span>{product.categoryLabel}</span>
              <span
                className={product.stock > 0 ? styles.inStock : styles.outOfStock}
              >
                {product.stock > 0 ? `Sẵn ${product.stock} slot` : "Tạm hết"}
              </span>
            </div>

            <Link href={`/products/${product.id}`}>
              <h3 className={styles.productTitle}>{product.name}</h3>
            </Link>

            <p className={styles.shortDesc}>{product.shortDesc}</p>
          </div>

          <div className={styles.perksRow}>
            {product.highlightPerks.slice(0, 3).map((perk) => (
              <span key={perk} className={styles.perkTag}>
                {perk}
              </span>
            ))}
          </div>

          <div className={styles.priceBar}>
            <div>
              {product.originalPrice && product.originalPrice > product.price && (
                <p className={styles.originalPrice}>
                  {formatCurrency(product.originalPrice)}
                </p>
              )}
              <p className={styles.currentPrice}>
                Từ {formatCurrency(product.price)}
              </p>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => setQuickBuyOpen(true)}
                className={styles.buyButton}
              >
                <ShoppingCart className={styles.buyIcon} />
                <span>Mua ngay</span>
              </button>
              <Link
                href={`/products/${product.id}`}
                aria-label="Xem chi tiết"
                className={styles.detailLink}
              >
                <ArrowUpRight className={styles.detailIcon} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <QuickBuyModal
        product={product}
        isOpen={quickBuyOpen}
        onClose={() => setQuickBuyOpen(false)}
      />
    </>
  );
}
