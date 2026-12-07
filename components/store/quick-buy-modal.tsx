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
import { calcDiscountPercent, formatCurrency } from "@/lib/utils";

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

  // Extract distinct plan types present in product variants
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
      <div className="space-y-5">
        {/* Step 1: Plan Type Selector (Add Family vs Cấp Mail Riêng) */}
        {availablePlanTypes.length > 1 && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8b97ae]">
              1. Chọn loại tài khoản
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availablePlanTypes.map((pt) => {
                const sample = product.variants.find(
                  (v) => (v.planType ?? product.accountType) === pt
                );
                const active = selectedPlan === pt;
                const isFamily = pt === "UPGRADE_OWNER";

                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setSelectedPlan(pt)}
                    className={`p-4 rounded-[12px] border text-left transition-all cursor-pointer space-y-2 ${
                      active
                        ? "border-[#00d4ff] bg-[#00d4ff]/10 shadow-[0_0_24px_rgba(0,212,255,0.1)]"
                        : "border-[#1e2433] bg-[#0b0e14] hover:border-[#2d364c]"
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
                    <p className="text-[12px] text-[#8b97ae] leading-relaxed">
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

        {/* Step 2: Duration Selector (1 / 3 / 6 / 12 Tháng) */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8b97ae]">
            {availablePlanTypes.length > 1
              ? "2. Chọn thời hạn sử dụng"
              : "1. Chọn thời hạn sử dụng"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {durationVariants.map((v) => {
              const active = v.id === activeVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`p-3 rounded-[10px] border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    active
                      ? "border-[#00d4ff] bg-[#00d4ff]/12 text-[#f4f7fb]"
                      : "border-[#1e2433] bg-[#0b0e14] text-[#94a3b8] hover:border-[#2d364c]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[13px] font-bold text-[#f4f7fb]">
                      {v.durationLabel ?? `${v.months} Tháng`}
                    </span>
                    {v.saveBadge && (
                      <Badge variant="success" size="sm" className="text-[10px] px-1.5">
                        {v.saveBadge}
                      </Badge>
                    )}
                  </div>
                  <span className="text-[14px] font-mono font-bold text-[#00d4ff]">
                    {formatCurrency(v.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Upgrade Email (only for Add Family) */}
        {needsEmail && (
          <div className="p-3.5 rounded-[12px] bg-[#0b0e14] border border-[#00d4ff]/30">
            <Input
              label="Gmail cần Add Family (Không cần mật khẩu)"
              type="email"
              value={upgradeEmail}
              onChange={(e) => setUpgradeEmail(e.target.value)}
              placeholder="your.email@gmail.com"
              leftIcon={<Mail className="size-4 text-[#00d4ff]" />}
            />
          </div>
        )}

        {/* Warranty Notice */}
        {isWarranty ? (
          <div className="p-3.5 rounded-[10px] bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-[12px] text-emerald-300">
            <ShieldCheck className="size-4.5 shrink-0 mt-0.5 text-emerald-400" />
            <span>
              {activeVariant.warrantyNote ?? product.warrantyNote}
            </span>
          </div>
        ) : (
          <div className="p-3.5 rounded-[10px] bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-[12px] text-amber-300">
            <AlertTriangle className="size-4.5 shrink-0 mt-0.5 text-amber-400" />
            <span>
              {activeVariant.warrantyNote ??
                "Gói tài khoản mail cấp riêng KHÔNG bảo hành (chỉ bao đăng nhập lần đầu)."}
            </span>
          </div>
        )}

        {/* Summary & Action Buttons */}
        <div className="pt-3 border-t border-[#1e2433] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              {activeVariant.originalPrice && (
                <span className="text-[12px] font-mono text-[#647087] line-through">
                  {formatCurrency(activeVariant.originalPrice)}
                </span>
              )}
              {discount > 0 && (
                <Badge variant="error" size="sm">
                  -{discount}%
                </Badge>
              )}
            </div>
            <p className="text-2xl font-mono font-bold text-[#00d4ff]">
              {formatCurrency(activeVariant.price)}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleAdd(false)}
              leftIcon={<ShoppingCart className="size-4" />}
            >
              Thêm giỏ
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => handleAdd(true)}
              leftIcon={<Zap className="size-4" />}
            >
              Mua ngay
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
