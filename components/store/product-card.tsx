"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, ArrowUpRight, Zap } from "lucide-react";
import type { DigitalProduct } from "@/types/store";
import {
  calcDiscountPercent,
  formatCurrency,
  getAccountTypeLabel,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";
import { QuickBuyModal } from "@/components/store/quick-buy-modal";
import { useStore } from "@/context/store-context";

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
      <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.35)] hover:border-[#00d4ff]/45 hover:shadow-[0_12px_36px_rgba(0,212,255,0.08)] transition-all duration-200 flex flex-col group">
        {/* Artwork */}
        <Link href={`/products/${product.id}`} className="relative block">
          <ServiceArtwork
            brandCode={product.brandCode}
            provider={product.provider}
            accentHex={product.accentHex}
            category={product.category}
            image={product.image}
            size="md"
          />

          {/* Top-left badges */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-20">
            {hasMultiPlan ? (
              <Badge
                variant="brand"
                size="sm"
                className="backdrop-blur-md bg-[#06070a]/85"
              >
                Add Family & Cấp Mail
              </Badge>
            ) : (
              <>
                <Badge
                  variant={planBadge.variant}
                  size="sm"
                  className="backdrop-blur-md bg-[#06070a]/80"
                >
                  {planBadge.shortLabel}
                </Badge>
                {product.hasWarranty === false ? (
                  <Badge
                    variant="warning"
                    size="sm"
                    className="backdrop-blur-md bg-amber-500/20"
                  >
                    Không BH
                  </Badge>
                ) : (
                  <Badge
                    variant="success"
                    size="sm"
                    className="backdrop-blur-md bg-emerald-500/20"
                  >
                    Có BH
                  </Badge>
                )}
              </>
            )}
            {discount > 0 && (
              <Badge
                variant="error"
                size="sm"
                className="backdrop-blur-md bg-rose-500/20"
              >
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Wishlist */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Lưu yêu thích"
            className="absolute top-3 right-3 z-20 size-8 rounded-full bg-[#06070a]/80 backdrop-blur-md border border-[#2a3246] flex items-center justify-center text-[#94a3b8] hover:text-rose-400 hover:border-rose-400/50 transition-colors cursor-pointer"
          >
            <Heart
              className={`size-4 ${isFav ? "fill-rose-500 text-rose-500" : ""}`}
            />
          </button>

          {/* Bottom overlay stats */}
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] bg-[#06070a]/85 border border-[#1e2433] text-[11px] font-mono text-[#cbd5e1]">
              {product.reviewCount > 0 ? (
                <>
                  <Star className="size-3 text-amber-400 fill-amber-400" />
                  <span className="font-semibold text-[#f4f7fb]">
                    {product.rating.toFixed(1)}
                  </span>
                </>
              ) : (
                <span className="text-[#8b97ae]">Chưa có đánh giá</span>
              )}
              {product.soldCount > 0 && (
                <span className="text-[#647087]">• Đã bán {product.soldCount}</span>
              )}
            </div>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#00d4ff]/15 border border-[#00d4ff]/30 text-[10px] font-mono font-bold text-[#00d4ff]">
              <Zap className="size-3 fill-[#00d4ff]" />
              1-12T
            </span>
          </div>
        </Link>

        {/* Body */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#647087]">
              <span>{product.categoryLabel}</span>
              <span
                className={
                  product.stock > 0 ? "text-emerald-400" : "text-rose-400"
                }
              >
                {product.stock > 0 ? `Sẵn ${product.stock} slot` : "Tạm hết"}
              </span>
            </div>

            <Link href={`/products/${product.id}`}>
              <h3 className="text-[15px] font-semibold text-[#f4f7fb] line-clamp-2 leading-snug group-hover:text-[#00d4ff] transition-colors">
                {product.name}
              </h3>
            </Link>

            <p className="text-[12px] text-[#8b97ae] line-clamp-2 leading-relaxed">
              {product.shortDesc}
            </p>
          </div>

          {/* Perks */}
          <div className="flex flex-wrap items-center gap-1.5">
            {product.highlightPerks.slice(0, 3).map((perk) => (
              <span
                key={perk}
                className="px-2 py-0.5 rounded-[5px] bg-[#0b0e14] border border-[#1e2433] text-[11px] font-mono text-[#cbd5e1]"
              >
                {perk}
              </span>
            ))}
          </div>

          {/* Price & Actions */}
          <div className="pt-3 border-t border-[#1e2433] flex items-end justify-between gap-2">
            <div>
              {product.originalPrice && product.originalPrice > product.price && (
                <p className="text-[11px] font-mono text-[#647087] line-through">
                  {formatCurrency(product.originalPrice)}
                </p>
              )}
              <p className="text-[16px] font-mono font-bold text-[#00d4ff] leading-tight">
                Từ {formatCurrency(product.price)}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => setQuickBuyOpen(true)}
                className="h-9 px-3.5 rounded-[8px] bg-[#00d4ff] hover:bg-[#38e0ff] text-[#031018] text-[12px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40"
              >
                <ShoppingCart className="size-3.5" />
                <span>Mua ngay</span>
              </button>
              <Link
                href={`/products/${product.id}`}
                aria-label="Xem chi tiết"
                className="size-9 rounded-[8px] bg-[#0b0e14] hover:bg-[#1a2030] border border-[#1e2433] text-[#cbd5e1] hover:text-[#f4f7fb] flex items-center justify-center transition-colors"
              >
                <ArrowUpRight className="size-4" />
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
