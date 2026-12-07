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
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-[440px] h-full bg-[#0b0e14] border-l border-[#1e2433] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1e2433] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-[8px] bg-[#00d4ff]/12 border border-[#00d4ff]/30 flex items-center justify-center text-[#00d4ff]">
              <ShoppingBag className="size-4.5" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-[#f4f7fb]">
                Giỏ tài khoản của bạn
              </h2>
              <p className="text-[12px] text-[#8b97ae] font-mono">
                {cart.reduce((s, i) => s + i.quantity, 0)} gói dịch vụ đã chọn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Đóng giỏ hàng"
            className="size-9 rounded-[8px] hover:bg-[#161b26] text-[#8b97ae] hover:text-[#f4f7fb] flex items-center justify-center cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Digital Delivery Banner */}
        <div className="px-6 py-3 bg-[#11141c] border-b border-[#1e2433] flex items-center gap-2.5 text-[12px]">
          <Zap className="size-4 text-[#00d4ff] shrink-0" />
          <span className="text-[#cbd5e1]">
            <strong className="text-emerald-400">Giao tự động 0₫ phí ship</strong> — nhận tài khoản ngay trong Kho sau thanh toán.
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="size-16 rounded-full bg-[#11141c] border border-[#1e2433] flex items-center justify-center text-[#647087]">
                <ShoppingBag className="size-7" />
              </div>
              <div className="space-y-1">
                <p className="text-[15px] font-semibold text-[#f4f7fb]">
                  Giỏ hàng đang trống
                </p>
                <p className="text-[13px] text-[#8b97ae] max-w-xs">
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
                  className="p-3.5 rounded-[12px] bg-[#11141c] border border-[#1e2433] flex gap-3.5"
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={() => setCartOpen(false)}
                    className="shrink-0"
                  >
                    <ServiceArtwork
                      brandCode={product.brandCode}
                      provider={product.provider}
                      accentHex={product.accentHex}
                      category={product.category}
                      size="sm"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${product.id}`}
                          onClick={() => setCartOpen(false)}
                          className="text-[13px] font-semibold text-[#f4f7fb] hover:text-[#00d4ff] line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <p className="text-[11px] font-mono text-[#8b97ae] mt-0.5 truncate">
                          {item.variantLabel}
                        </p>
                        {item.upgradeEmail && (
                          <p className="text-[11px] font-mono text-emerald-400 truncate mt-0.5">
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
                        className="text-[#647087] hover:text-rose-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2.5">
                      <div className="inline-flex items-center rounded-[6px] border border-[#232a3c] bg-[#0b0e14]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.variantId,
                              item.quantity - 1
                            )
                          }
                          className="size-7 flex items-center justify-center text-[#cbd5e1] hover:text-[#00d4ff] cursor-pointer"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-7 text-center text-[12px] font-mono font-semibold text-[#f4f7fb]">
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
                          className="size-7 flex items-center justify-center text-[#cbd5e1] hover:text-[#00d4ff] cursor-pointer"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>

                      <span className="text-[14px] font-mono font-bold text-[#00d4ff]">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#1e2433] bg-[#11141c] space-y-4">
            <div className="space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between text-[#8b97ae]">
                <span>Tạm tính</span>
                <span className="font-mono font-bold text-[17px] text-[#f4f7fb]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <p className="text-[11px] text-[#647087]">
                Dùng mã <span className="font-mono text-[#00d4ff]">GEMINIPRO</span> (giảm 12%) hoặc <span className="font-mono text-[#00d4ff]">KTSHARE10</span> (giảm 10%) khi thanh toán
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link href="/checkout" onClick={() => setCartOpen(false)}>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  rightIcon={<ArrowRight className="size-4" />}
                >
                  Thanh toán & Nhận tài khoản
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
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
