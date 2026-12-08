"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  AlertTriangle,
  Mail,
  Zap,
  ShoppingCart,
  Users,
  KeyRound,
} from "lucide-react";
import type { AccountPlanType, DigitalProduct } from "@/types/store";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useStore } from "@/context/store-context";
import { calcDiscountPercent, cn, formatCurrency } from "@/lib/utils";
import styles from "./quick-buy-modal.module.css";

interface QuickBuyModalProps {
  product: DigitalProduct;
  isOpen: boolean;
  onClose: () => void;
  initialPlanType?: AccountPlanType;
}

export function QuickBuyModal({
  product,
  isOpen,
  onClose,
  initialPlanType,
}: QuickBuyModalProps) {
  const router = useRouter();
  const { addToCart, currentUser } = useStore();

  const availablePlanTypes = React.useMemo(() => {
    const types: AccountPlanType[] = [];
    product.variants.forEach((v) => {
      const t = v.planType ?? product.accountType;
      if (!types.includes(t)) types.push(t);
    });
    return types;
  }, [product]);

  const [selectedPlan, setSelectedPlan] = React.useState<AccountPlanType>(
    initialPlanType ?? availablePlanTypes[0] ?? product.accountType
  );

  React.useEffect(() => {
    if (isOpen) {
      setSelectedPlan(
        initialPlanType ?? availablePlanTypes[0] ?? product.accountType
      );
    }
  }, [isOpen, initialPlanType, availablePlanTypes, product.accountType]);

  const durationVariants = React.useMemo(
    () =>
      product.variants.filter(
        (v) => (v.planType ?? product.accountType) === selectedPlan
      ),
    [product, selectedPlan]
  );

  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(
    durationVariants[0]?.id ?? product.variants[0]?.id ?? ""
  );

  React.useEffect(() => {
    if (!durationVariants.some((v) => v.id === selectedVariantId)) {
      setSelectedVariantId(durationVariants[0]?.id ?? "");
    }
  }, [durationVariants, selectedVariantId]);

  const [upgradeEmail, setUpgradeEmail] = React.useState(
    currentUser?.email ?? ""
  );

  const activeVariant =
    durationVariants.find((v) => v.id === selectedVariantId) ??
    durationVariants[0] ??
    product.variants[0];

  if (!activeVariant) return null;

  const isWarranty =
    activeVariant.hasWarranty !== undefined
      ? activeVariant.hasWarranty
      : product.hasWarranty !== false;
  const needsEmail =
    activeVariant.requiresUpgradeEmail !== undefined
      ? activeVariant.requiresUpgradeEmail
      : Boolean(product.requiresUpgradeEmail);
  const discount = calcDiscountPercent(
    activeVariant.price,
    activeVariant.originalPrice
  );

  function handleAdd(goCheckout: boolean) {
    addToCart(product.id, {
      variantId: activeVariant.id,
      quantity: 1,
      upgradeEmail: needsEmail ? upgradeEmail.trim() || undefined : undefined,
      openDrawer: !goCheckout,
    });
    onClose();
    if (goCheckout) {
      router.push("/checkout");
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      description="Chọn hình thức tài khoản và thời hạn sử dụng (1 / 3 / 6 / 12 tháng)"
      size="lg"
    >
      <div className={styles.content}>
        {availablePlanTypes.length > 1 && (
          <div className={styles.section}>
            <p className={styles.sectionLabel}>1. Chọn loại tài khoản</p>
            <div className={styles.planGrid}>
              {availablePlanTypes.map((pt) => {
                const sample = product.variants.find(
                  (v) => (v.planType ?? product.accountType) === pt
                );
                const isSelected = selectedPlan === pt;
                const isFamily = pt === "UPGRADE_OWNER";

                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setSelectedPlan(pt)}
                    className={cn(
                      styles.planOption,
                      isSelected && styles.planOptionActive
                    )}
                  >
                    <div className={styles.planHeader}>
                      <span className={styles.planTitle}>
                        {isFamily ? (
                          <Users className={styles.familyIcon} />
                        ) : (
                          <KeyRound className={styles.mailIcon} />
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
                    <p className={styles.planDescription}>
                      {isFamily
                        ? "Nâng cấp thẳng trên Gmail của bạn (không cần mật khẩu), bảo hành Full thời hạn."
                        : "Cấp Gmail mới (Email + Pass) giao tự động 30s, tự do đổi pass. Không bảo hành."}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className={styles.section}>
          <p className={styles.sectionLabel}>
            {availablePlanTypes.length > 1
              ? "2. Chọn thời hạn sử dụng"
              : "1. Chọn thời hạn sử dụng"}
          </p>
          <div className={styles.durationGrid}>
            {durationVariants.map((v) => {
              const isSelected = v.id === activeVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={cn(
                    styles.durationOption,
                    isSelected && styles.durationOptionActive
                  )}
                >
                  <div className={styles.durationHeader}>
                    <span className={styles.durationLabel}>
                      {v.durationLabel ?? `${v.months} Tháng`}
                    </span>
                    {v.saveBadge && (
                      <Badge variant="success" size="sm" className={styles.saveBadge}>
                        {v.saveBadge}
                      </Badge>
                    )}
                  </div>
                  <span className={styles.durationPrice}>
                    {formatCurrency(v.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {needsEmail && (
          <div className={styles.emailCard}>
            <Input
              label="Gmail cần Add Family (Không cần mật khẩu)"
              type="email"
              value={upgradeEmail}
              onChange={(e) => setUpgradeEmail(e.target.value)}
              placeholder="your.email@gmail.com"
              leftIcon={<Mail className={styles.familyIcon} />}
            />
          </div>
        )}

        {isWarranty ? (
          <div className={cn(styles.warrantyBanner, styles.warrantyCovered)}>
            <ShieldCheck className={cn(styles.warrantyIcon, styles.warrantyIconSuccess)} />
            <span>{activeVariant.warrantyNote ?? product.warrantyNote}</span>
          </div>
        ) : (
          <div className={cn(styles.warrantyBanner, styles.warrantyUncovered)}>
            <AlertTriangle className={cn(styles.warrantyIcon, styles.warrantyIconWarning)} />
            <span>
              {activeVariant.warrantyNote ??
                "Gói tài khoản mail cấp riêng KHÔNG bảo hành (chỉ bao đăng nhập lần đầu)."}
            </span>
          </div>
        )}

        <div className={styles.summaryBar}>
          <div>
            <div className={styles.originalPriceRow}>
              {activeVariant.originalPrice && (
                <span className={styles.originalPrice}>
                  {formatCurrency(activeVariant.originalPrice)}
                </span>
              )}
              {discount > 0 && (
                <Badge variant="error" size="sm">
                  -{discount}%
                </Badge>
              )}
            </div>
            <p className={styles.totalPrice}>
              {formatCurrency(activeVariant.price)}
            </p>
          </div>

          <div className={styles.actionRow}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleAdd(false)}
              leftIcon={<ShoppingCart className={styles.actionIcon} />}
            >
              Thêm giỏ
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => handleAdd(true)}
              leftIcon={<Zap className={styles.actionIcon} />}
            >
              Mua ngay
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
