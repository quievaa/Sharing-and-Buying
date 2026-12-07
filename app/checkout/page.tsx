"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  QrCode,
  Wallet,
  CreditCard,
  Tag,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  Copy,
  KeyRound,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { PROMO_CODES } from "@/data/accounts";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";
import type { Order, DeliveredCredential } from "@/types/store";

export default function CheckoutPage() {
  const {
    cart,
    products,
    cartSubtotal,
    currentUser,
    placeOrder,
    pushToast,
  } = useStore();

  const [deliveryEmail, setDeliveryEmail] = React.useState(
    currentUser?.email ?? ""
  );
  const [contactTelegram, setContactTelegram] = React.useState(
    currentUser?.telegramHandle ?? ""
  );
  const [note, setNote] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState<
    "VIETQR" | "MOMO" | "VNPAY" | "WALLET_KT"
  >("VIETQR");

  const [promoInput, setPromoInput] = React.useState("");
  const [appliedPromo, setAppliedPromo] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<{
    order: Order;
    credentials: DeliveredCredential[];
  } | null>(null);

  const promoObj = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discount = promoObj
    ? Math.min(
        promoObj.maxDiscount,
        Math.round((cartSubtotal * promoObj.percent) / 100)
      )
    : 0;
  const grandTotal = Math.max(0, cartSubtotal - discount);

  function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      pushToast({
        title: `Áp dụng mã ${code} thành công`,
        description: PROMO_CODES[code].label,
        variant: "success",
      });
    } else {
      pushToast({
        title: "Mã giảm giá không hợp lệ",
        description: "Thử mã GEMINIPRO, KTSHARE10 hoặc NEWUSER.",
        variant: "error",
      });
    }
  }

  function copyText(text: string, label: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    pushToast({ title: `Đã sao chép ${label}`, variant: "info" });
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!deliveryEmail.trim() || !contactTelegram.trim()) {
      setError(
        "Vui lòng nhập Email nhận tài khoản và Telegram liên hệ để hỗ trợ nhanh."
      );
      return;
    }

    if (
      paymentMethod === "WALLET_KT" &&
      currentUser &&
      currentUser.walletBalance < grandTotal
    ) {
      setError("Số dư Ví KT không đủ. Vui lòng chọn VietQR hoặc MoMo.");
      return;
    }

    const orderItems = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          brandCode: prod.brandCode,
          accentHex: prod.accentHex,
          variantLabel: item.variantLabel,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          upgradeEmail: item.upgradeEmail,
          planType: item.planType,
          hasWarranty: item.hasWarranty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (orderItems.length === 0) {
      setError("Giỏ hàng của bạn đang trống.");
      return;
    }

    setSubmitting(true);
    const placed = await placeOrder({
      items: orderItems,
      subtotal: cartSubtotal,
      discount,
      total: grandTotal,
      paymentMethod,
      deliveryEmail: deliveryEmail.trim(),
      contactTelegram: contactTelegram.trim(),
      note: note.trim() || undefined,
      promoCode: appliedPromo ?? undefined,
    });
    setSubmitting(false);

    if (placed) {
      setResult(placed);
    }
  }

  if (result) {
    return (
      <div className="min-h-[82vh] bg-[#06070a] py-12 px-5 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-[#11141c] border border-[#00d4ff]/35 rounded-[16px] p-6 sm:p-8 space-y-6 shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
          <div className="text-center space-y-2.5">
            <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="size-8" />
            </div>
            <Badge variant="brand" size="sm">
              GIAO TÀI KHOẢN TỰ ĐỘNG THÀNH CÔNG
            </Badge>
            <h1 className="text-2xl font-bold text-[#f4f7fb]">
              Tài khoản của bạn đã sẵn sàng!
            </h1>
            <p className="text-[13px] text-[#8b97ae]">
              Mã đơn hàng:{" "}
              <span className="font-mono font-bold text-[#00d4ff]">
                {result.order.id}
              </span>{" "}
              • Đã đồng bộ về email{" "}
              <span className="font-mono text-[#f4f7fb]">
                {result.order.deliveryEmail}
              </span>
            </p>
          </div>

          {/* Instant Delivered Credentials */}
          <div className="space-y-3">
            {result.credentials.map((cred) => (
              <div
                key={cred.id}
                className="p-4 rounded-[12px] bg-[#0b0e14] border border-[#232a3c] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <KeyRound className="size-4 text-[#00d4ff]" />
                    <span className="text-[14px] font-bold text-[#f4f7fb]">
                      {cred.productName}
                    </span>
                  </div>
                  <Badge variant="success" size="sm">
                    ĐÃ KÍCH HOẠT
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
                  <div className="p-2.5 rounded-[8px] bg-[#11141c] border border-[#1e2433] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[#647087] text-[10px] font-mono uppercase">
                        Email đăng nhập / Nâng cấp
                      </p>
                      <p className="font-mono text-[#f4f7fb] truncate">
                        {cred.loginEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(cred.loginEmail, "Email")}
                      className="p-1.5 rounded-[6px] hover:bg-[#1e2433] text-[#00d4ff] cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </div>

                  {cred.loginPassword && (
                    <div className="p-2.5 rounded-[8px] bg-[#11141c] border border-[#1e2433] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[#647087] text-[10px] font-mono uppercase">
                          Mật khẩu
                        </p>
                        <p className="font-mono text-[#00d4ff] truncate">
                          {cred.loginPassword}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(cred.loginPassword!, "Mật khẩu")
                        }
                        className="p-1.5 rounded-[6px] hover:bg-[#1e2433] text-[#00d4ff] cursor-pointer"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {cred.profilePin && (
                  <p className="text-[12px] font-mono text-amber-400">
                    {cred.profilePin}
                  </p>
                )}

                <p className="text-[12px] text-[#8b97ae]">
                  {cred.activationNote}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/account?tab=vault" className="flex-1">
              <Button variant="primary" className="w-full">
                Mở Kho Tài Khoản của tôi
              </Button>
            </Link>
            <Link href="/products" className="flex-1">
              <Button variant="outline" className="w-full">
                Tiếp tục mua thêm
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#06070a] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="size-16 rounded-full bg-[#11141c] border border-[#1e2433] flex items-center justify-center text-[#647087]">
          <ShoppingBag className="size-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#f4f7fb]">
          Giỏ tài khoản đang trống
        </h1>
        <p className="text-[14px] text-[#8b97ae] max-w-md">
          Chọn ngay gói Gemini Pro chính chủ hoặc tham gia nhóm mua chung để tiết kiệm tới 75%.
        </p>
        <Link href="/products">
          <Button variant="primary">Khám phá kho tài khoản</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-10 px-5 lg:px-12">
      <div className="max-w-[1312px] mx-auto space-y-8">
        <div className="pb-5 border-b border-[#1e2433]">
          <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
            THANH TOÁN & KÍCH HOẠT TỰ ĐỘNG
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Hoàn tất đơn tài khoản của bạn
          </h1>
        </div>

        <form
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Digital Delivery Info */}
            <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Zap className="size-5 text-[#00d4ff]" />
                <h2 className="text-[16px] font-bold text-[#f4f7fb]">
                  1. Thông tin nhận tài khoản & bảo hành
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email nhận tài khoản / Lời mời nâng cấp"
                  type="email"
                  required
                  value={deliveryEmail}
                  onChange={(e) => setDeliveryEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                />
                <Input
                  label="Telegram hỗ trợ & bảo hành"
                  required
                  value={contactTelegram}
                  onChange={(e) => setContactTelegram(e.target.value)}
                  placeholder="@username hoặc SĐT Telegram"
                />
              </div>

              <Input
                label="Ghi chú nâng cấp (tùy chọn)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Email Gmail cần nâng cấp hoặc yêu cầu ghi chú thêm..."
              />
            </div>

            {/* Payment Method */}
            <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard className="size-5 text-[#00d4ff]" />
                <h2 className="text-[16px] font-bold text-[#f4f7fb]">
                  2. Phương thức thanh toán tự động 24/7
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: "VIETQR" as const,
                    label: "Chuyển khoản VietQR 24/7",
                    desc: "Quét mã tự động duyệt & giao trong 30 giây",
                    icon: QrCode,
                  },
                  {
                    id: "WALLET_KT" as const,
                    label: "Số dư Ví KT",
                    desc: currentUser
                      ? `Số dư hiện có: ${formatCurrency(
                          currentUser.walletBalance
                        )}`
                      : "Đăng nhập để dùng số dư ví",
                    icon: Wallet,
                  },
                  {
                    id: "MOMO" as const,
                    label: "Ví điện tử MoMo",
                    desc: "Thanh toán 1 chạm, miễn phí giao dịch",
                    icon: Wallet,
                  },
                  {
                    id: "VNPAY" as const,
                    label: "VNPay / Thẻ Visa / Master",
                    desc: "Hỗ trợ thẻ quốc tế & ngân hàng nội địa",
                    icon: CreditCard,
                  },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-4 rounded-[12px] border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? "border-[#00d4ff] bg-[#00d4ff]/10"
                        : "border-[#1e2433] bg-[#0b0e14] hover:border-[#2d364c]"
                    }`}
                  >
                    <pm.icon className="size-5 text-[#00d4ff] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[13px] font-bold text-[#f4f7fb]">
                        {pm.label}
                      </p>
                      <p className="text-[11px] text-[#8b97ae] mt-0.5">
                        {pm.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-[#11141c] border border-[#232a3c] rounded-[16px] p-6 space-y-5 lg:sticky lg:top-[100px]">
            <h2 className="text-[16px] font-bold text-[#f4f7fb] pb-3 border-b border-[#1e2433]">
              Chi tiết đơn hàng ({cart.reduce((s, i) => s + i.quantity, 0)} gói)
            </h2>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-center gap-3"
                  >
                    <ServiceArtwork
                      brandCode={product.brandCode}
                      provider={product.provider}
                      accentHex={product.accentHex}
                      category={product.category}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-[#f4f7fb] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] font-mono text-[#8b97ae] truncate">
                        SL: {item.quantity} • {item.variantLabel}
                      </p>
                    </div>
                    <span className="text-[13px] font-mono font-bold text-[#f4f7fb] shrink-0">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Promo */}
            <div className="pt-3 border-t border-[#1e2433] space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="size-4 text-[#647087] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Mã giảm: GEMINIPRO, KTSHARE10..."
                    className="w-full h-10 pl-9 pr-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[13px] font-mono uppercase text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff]"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-10"
                  onClick={handleApplyPromo}
                >
                  Áp dụng
                </Button>
              </div>
              {appliedPromo && promoObj && (
                <p className="text-[11px] text-emerald-400 font-medium">
                  Đã áp dụng {appliedPromo}: {promoObj.label}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 pt-3 border-t border-[#1e2433] text-[13px]">
              <div className="flex justify-between text-[#8b97ae]">
                <span>Tạm tính</span>
                <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>Giảm giá ưu đãi</span>
                <span className="font-mono">-{formatCurrency(discount)}</span>
              </div>
              <div className="flex justify-between text-[#8b97ae]">
                <span>Phí giao tài khoản</span>
                <span className="font-mono text-emerald-400">Miễn phí (0₫)</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#1e2433]">
                <span className="text-[15px] font-bold text-[#f4f7fb]">
                  Tổng thanh toán
                </span>
                <span className="text-2xl font-mono font-bold text-[#00d4ff]">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-[8px] bg-rose-500/12 border border-rose-500/30 text-[12px] text-rose-300">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
              rightIcon={<ArrowRight className="size-4.5" />}
            >
              {submitting ? "Đang xử lý đơn hàng..." : "Thanh toán & Nhận tài khoản ngay"}
            </Button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#8b97ae]">
              <ShieldCheck className="size-4 text-[#00d4ff]" />
              <span>Giao tự động 30 giây • Bảo hành 1 đổi 1 Full thời hạn</span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
