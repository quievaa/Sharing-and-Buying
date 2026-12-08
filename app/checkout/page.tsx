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
import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";
import type { Order, DeliveredCredential } from "@/types/store";
import styles from "./page.module.css";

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
    if (!navigator.clipboard) {
      pushToast({ title: `Không thể sao chép ${label}`, variant: "error" });
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => {
        pushToast({ title: `Đã sao chép ${label}`, variant: "info" });
      })
      .catch(() => {
        pushToast({ title: `Không thể sao chép ${label}`, variant: "error" });
      });
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!currentUser) {
      setError("Vui lòng đăng nhập để đặt hàng và gắn đơn vào tài khoản của bạn.");
      return;
    }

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
          variantId: item.variantId,
          sharingPoolId: item.sharingPoolId,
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
    const isPending = result.order.status === "PENDING";
    return (
      <div className={styles.resultPage}>
        <div className={styles.resultCard}>
          <div className={styles.resultHeader}>
            <div className={styles.resultStatusIcon}>
              <CheckCircle2 className={styles.statusCheckIcon} />
            </div>
            <Badge variant="brand" size="sm">
              {isPending
                ? "ĐƠN HÀNG ĐANG CHỜ XÁC NHẬN THANH TOÁN"
                : "GIAO TÀI KHOẢN TỰ ĐỘNG THÀNH CÔNG"}
            </Badge>
            <h1 className={styles.resultTitle}>
              {isPending
                ? "Đã ghi nhận đơn hàng của bạn!"
                : "Tài khoản của bạn đã sẵn sàng!"}
            </h1>
            <p className={styles.resultSubtitle}>
              Mã đơn hàng:{" "}
              <span className={styles.orderIdHighlight}>
                {result.order.id}
              </span>{" "}
              {isPending
                ? "• Tài khoản sẽ được giao sau khi Admin xác nhận thanh toán, gửi về email "
                : "• Đã đồng bộ về email "}
              <span className={styles.deliveryEmailHighlight}>
                {result.order.deliveryEmail}
              </span>
            </p>
          </div>

          <div className={styles.credentialsList}>
            {result.credentials.map((cred) => (
              <div key={cred.id} className={styles.credentialCard}>
                <div className={styles.credentialCardHeader}>
                  <div className={styles.credentialProductTitle}>
                    <KeyRound className={styles.keyIcon} />
                    <span className={styles.credentialProductName}>
                      {cred.productName}
                    </span>
                  </div>
                  <Badge variant="success" size="sm">
                    ĐÃ KÍCH HOẠT
                  </Badge>
                </div>

                <div className={styles.credentialFieldsGrid}>
                  <div className={styles.credentialFieldBox}>
                    <div className={styles.credentialFieldContent}>
                      <p className={styles.credentialFieldLabel}>
                        Email đăng nhập / Nâng cấp
                      </p>
                      <p className={styles.credentialEmailValue}>
                        {cred.loginEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(cred.loginEmail, "Email")}
                      className={styles.copyButton}
                    >
                      <Copy className={styles.copyIcon} />
                    </button>
                  </div>

                  {cred.loginPassword && (
                    <div className={styles.credentialFieldBox}>
                      <div className={styles.credentialFieldContent}>
                        <p className={styles.credentialFieldLabel}>
                          Mật khẩu
                        </p>
                        <p className={styles.credentialPasswordValue}>
                          {cred.loginPassword}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(cred.loginPassword!, "Mật khẩu")
                        }
                        className={styles.copyButton}
                      >
                        <Copy className={styles.copyIcon} />
                      </button>
                    </div>
                  )}
                </div>

                {cred.profilePin && (
                  <p className={styles.profilePinNote}>
                    {cred.profilePin}
                  </p>
                )}

                <p className={styles.activationNote}>
                  {cred.activationNote}
                </p>
              </div>
            ))}
          </div>

          <div className={styles.resultActions}>
            <Link href="/account?tab=vault" className={styles.actionLink}>
              <Button variant="primary" className={styles.fullWidthButton}>
                Mở Kho Tài Khoản của tôi
              </Button>
            </Link>
            <Link href="/products" className={styles.actionLink}>
              <Button variant="outline" className={styles.fullWidthButton}>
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
      <div className={styles.emptyPage}>
        <div className={styles.emptyIconBadge}>
          <ShoppingBag className={styles.emptyBagIcon} />
        </div>
        <h1 className={styles.emptyTitle}>
          Giỏ tài khoản đang trống
        </h1>
        <p className={styles.emptyDescription}>
          Chọn ngay gói Gemini Pro chính chủ hoặc tham gia nhóm mua chung để tiết kiệm tới 75%.
        </p>
        <Link href="/products">
          <Button variant="primary">Khám phá kho tài khoản</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageContainer}>
        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>
            THANH TOÁN & KÍCH HOẠT TỰ ĐỘNG
          </span>
          <h1 className={styles.pageTitle}>
            Hoàn tất đơn tài khoản của bạn
          </h1>
        </div>

        <form onSubmit={handleSubmitOrder} className={styles.checkoutForm}>
          <div className={styles.formColumn}>
            <div className={styles.formSectionCard}>
              <div className={styles.sectionHeadingRow}>
                <Zap className={styles.sectionIcon} />
                <h2 className={styles.sectionHeading}>
                  1. Thông tin nhận tài khoản & bảo hành
                </h2>
              </div>

              <div className={styles.inputGrid}>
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

            <div className={styles.formSectionCard}>
              <div className={styles.sectionHeadingRow}>
                <CreditCard className={styles.sectionIcon} />
                <h2 className={styles.sectionHeading}>
                  2. Phương thức thanh toán tự động 24/7
                </h2>
              </div>

              <div className={styles.paymentGrid}>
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
                    className={cn(
                      styles.paymentOption,
                      paymentMethod === pm.id && styles.paymentOptionActive
                    )}
                  >
                    <pm.icon className={styles.paymentOptionIcon} />
                    <div>
                      <p className={styles.paymentOptionLabel}>
                        {pm.label}
                      </p>
                      <p className={styles.paymentOptionDesc}>
                        {pm.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className={styles.summaryAside}>
            <h2 className={styles.summaryTitle}>
              Chi tiết đơn hàng ({cart.reduce((s, i) => s + i.quantity, 0)} gói)
            </h2>

            <div className={styles.cartItemList}>
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className={styles.cartItemRow}
                  >
                    <ServiceArtwork
                      brandCode={product.brandCode}
                      provider={product.provider}
                      accentHex={product.accentHex}
                      category={product.category}
                      size="sm"
                    />
                    <div className={styles.cartItemInfo}>
                      <p className={styles.cartItemName}>
                        {product.name}
                      </p>
                      <p className={styles.cartItemMeta}>
                        SL: {item.quantity} • {item.variantLabel}
                      </p>
                    </div>
                    <span className={styles.cartItemPrice}>
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className={styles.promoSection}>
              <div className={styles.promoRow}>
                <div className={styles.promoInputWrap}>
                  <Tag className={styles.promoTagIcon} />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Mã giảm: GEMINIPRO, KTSHARE10..."
                    className={styles.promoInput}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={styles.promoApplyButton}
                  onClick={handleApplyPromo}
                >
                  Áp dụng
                </Button>
              </div>
              {appliedPromo && promoObj && (
                <p className={styles.promoAppliedNote}>
                  Đã áp dụng {appliedPromo}: {promoObj.label}
                </p>
              )}
            </div>

            <div className={styles.totalsSection}>
              <div className={styles.totalRowMuted}>
                <span>Tạm tính</span>
                <span className={styles.monoValue}>{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className={styles.totalRowDiscount}>
                <span>Giảm giá ưu đãi</span>
                <span className={styles.monoValue}>-{formatCurrency(discount)}</span>
              </div>
              <div className={styles.totalRowMuted}>
                <span>Phí giao tài khoản</span>
                <span className={styles.freeShippingValue}>Miễn phí (0₫)</span>
              </div>
              <div className={styles.grandTotalRow}>
                <span className={styles.grandTotalLabel}>
                  Tổng thanh toán
                </span>
                <span className={styles.grandTotalValue}>
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            {error && (
              <div className={styles.errorAlert}>
                {error}
              </div>
            )}

            {!currentUser && (
              <div className={styles.loginNotice}>
                <span>Bạn cần đăng nhập để đặt hàng.</span>
                <Link href="/login" className={styles.loginNoticeLink}>
                  Đăng nhập ngay
                </Link>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className={styles.fullWidthButton}
              rightIcon={<ArrowRight className={styles.submitArrowIcon} />}
            >
              {submitting ? "Đang xử lý đơn hàng..." : "Thanh toán & Nhận tài khoản ngay"}
            </Button>

            <div className={styles.trustFooter}>
              <ShieldCheck className={styles.trustShieldIcon} />
              <span>Giao tự động 30 giây • Bảo hành 1 đổi 1 Full thời hạn</span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
