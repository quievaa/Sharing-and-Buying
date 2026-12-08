"use client";

import * as React from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ServiceArtwork } from "@/components/store/service-artwork";
import styles from "./cart-drawer.module.css";

export function CartDrawer() {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  React.useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className={styles.root}>
      <div
        className={styles.backdrop}
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />

      <aside className={styles.drawer}>
        <div className={styles.header}>
          <div className={styles.headerBrand}>
            <div className={styles.headerIconBadge}>
              <ShoppingBag className={styles.headerIcon} />
            </div>
            <div>
              <h2 className={styles.headerTitle}>Giỏ tài khoản của bạn</h2>
              <p className={styles.headerCount}>
                {cart.reduce((s, i) => s + i.quantity, 0)} gói dịch vụ đã chọn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Đóng giỏ hàng"
            className={styles.closeButton}
          >
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.deliveryBanner}>
          <Zap className={styles.deliveryIcon} />
          <span className={styles.deliveryText}>
            <strong className={styles.deliveryHighlight}>
              Giao tự động 0₫ phí ship
            </strong>{" "}
            — nhận tài khoản ngay trong Kho sau thanh toán.
          </span>
        </div>

        <div className={styles.itemsList}>
          {cart.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIconWrap}>
                <ShoppingBag className={styles.emptyIcon} />
              </div>
              <div className={styles.emptyCopy}>
                <p className={styles.emptyTitle}>Giỏ hàng đang trống</p>
                <p className={styles.emptyDescription}>
                  Chọn ngay gói nâng cấp Gemini Pro chính chủ hoặc tham gia nhóm mua chung để tiết kiệm tới 75%.
                </p>
              </div>
              <Link href="/products" onClick={() => setCartOpen(false)}>
                <Button variant="primary" size="sm">
                  Xem kho tài khoản
                </Button>
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;

              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className={styles.cartItem}
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={() => setCartOpen(false)}
                    className={styles.itemThumbLink}
                  >
                    <ServiceArtwork
                      brandCode={product.brandCode}
                      provider={product.provider}
                      accentHex={product.accentHex}
                      category={product.category}
                      size="sm"
                    />
                  </Link>

                  <div className={styles.itemBody}>
                    <div className={styles.itemTop}>
                      <div className={styles.itemMeta}>
                        <Link
                          href={`/products/${product.id}`}
                          onClick={() => setCartOpen(false)}
                          className={styles.itemName}
                        >
                          {product.name}
                        </Link>
                        <p className={styles.itemVariant}>{item.variantLabel}</p>
                        {item.upgradeEmail && (
                          <p className={styles.itemUpgradeEmail}>
                            Email nâng: {item.upgradeEmail}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.productId, item.variantId)
                        }
                        aria-label="Xóa"
                        className={styles.removeButton}
                      >
                        <Trash2 className={styles.removeIcon} />
                      </button>
                    </div>

                    <div className={styles.itemBottom}>
                      <div className={styles.quantityControl}>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.variantId,
                              item.quantity - 1
                            )
                          }
                          className={styles.quantityButton}
                        >
                          <Minus className={styles.quantityIcon} />
                        </button>
                        <span className={styles.quantityValue}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.variantId,
                              item.quantity + 1
                            )
                          }
                          className={styles.quantityButton}
                        >
                          <Plus className={styles.quantityIcon} />
                        </button>
                      </div>

                      <span className={styles.itemPrice}>
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.subtotalBlock}>
              <div className={styles.subtotalRow}>
                <span>Tạm tính</span>
                <span className={styles.subtotalValue}>
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <p className={styles.couponHint}>
                Dùng mã <span className={styles.couponCode}>GEMINIPRO</span> (giảm 12%) hoặc{" "}
                <span className={styles.couponCode}>KTSHARE10</span> (giảm 10%) khi thanh toán
              </p>
            </div>

            <div className={styles.footerActions}>
              <Link href="/checkout" onClick={() => setCartOpen(false)}>
                <Button
                  variant="primary"
                  size="md"
                  className={styles.fullWidthButton}
                  rightIcon={<ArrowRight className={styles.arrowIcon} />}
                >
                  Thanh toán & Nhận tài khoản
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className={styles.fullWidthButton}
                onClick={() => setCartOpen(false)}
              >
                Tiếp tục chọn gói
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
