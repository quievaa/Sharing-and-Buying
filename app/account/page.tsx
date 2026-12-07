"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  KeyRound,
  Package,
  Heart,
  User,
  ShieldCheck,
  LogOut,
  ArrowUpRight,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import {
  formatCurrency,
  formatDate,
  getAccountTypeLabel,
  getOrderStatusBadge,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/store/product-card";
import { ServiceArtwork } from "@/components/store/service-artwork";

function AccountPortalContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "vault";
  const [activeTab, setActiveTab] = React.useState(initialTab);
  const [revealedIds, setRevealedIds] = React.useState<string[]>([]);

  const {
    currentUser,
    vault,
    orders,
    wishlist,
    products,
    requestWarranty,
    pushToast,
    logoutUser,
  } = useStore();

  React.useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setActiveTab(t);
  }, [searchParams]);

  function toggleReveal(id: string) {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function copyValue(val: string, label: string) {
    navigator.clipboard?.writeText(val).catch(() => {});
    pushToast({ title: `Đã sao chép ${label}`, variant: "info" });
  }

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] bg-[#06070a] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#f4f7fb]">
          Vui lòng đăng nhập để mở Kho Tài Khoản
        </h1>
        <p className="text-[14px] text-[#8b97ae] max-w-md">
          Xem email/mật khẩu tài khoản đã mua, kiểm tra ngày hết hạn và gửi yêu cầu bảo hành 1 đổi 1.
        </p>
        <Link href="/login">
          <Button variant="primary">Đăng nhập ngay</Button>
        </Link>
      </div>
    );
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-10 px-5 lg:px-12">
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#1e2433]">
            <div className="size-12 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#2563eb] text-[#031018] font-mono font-bold flex items-center justify-center text-[15px]">
              {currentUser.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#f4f7fb] truncate">
                {currentUser.fullName}
              </p>
              <Badge variant="brand" size="sm" className="mt-1">
                {currentUser.memberTier} MEMBER
              </Badge>
            </div>
          </div>

          {/* Wallet Mini Card */}
          <div className="p-3.5 rounded-[10px] bg-[#0b0e14] border border-[#1e2433] flex items-center justify-between">
            <div className="flex items-center gap-2 text-[12px] text-[#8b97ae]">
              <Wallet className="size-4 text-[#00d4ff]" />
              <span>Ví KT</span>
            </div>
            <span className="font-mono font-bold text-[14px] text-emerald-400">
              {formatCurrency(currentUser.walletBalance)}
            </span>
          </div>

          <nav className="space-y-1.5">
            {[
              {
                id: "vault",
                label: "Kho tài khoản đã mua",
                icon: KeyRound,
                count: vault.length,
              },
              {
                id: "orders",
                label: "Lịch sử đơn hàng",
                icon: Package,
                count: orders.length,
              },
              {
                id: "wishlist",
                label: "Gói đã lưu",
                icon: Heart,
                count: wishlistProducts.length,
              },
              { id: "profile", label: "Hồ sơ & Bảo mật", icon: User },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? "bg-[#00d4ff]/12 text-[#00d4ff] font-semibold border border-[#00d4ff]/25"
                    : "text-[#94a3b8] hover:bg-[#171b26] hover:text-[#f4f7fb]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="size-4" />
                  {item.label}
                </span>
                {item.count !== undefined && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#0b0e14] border border-[#1e2433]">
                    {item.count}
                  </span>
                )}
              </button>
            ))}

            {currentUser.role === "ADMIN" && (
              <Link
                href="/admin"
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-[13px] font-semibold text-[#00d4ff] hover:bg-[#00d4ff]/10 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4" />
                  Quản trị kho tài khoản
                </span>
                <ArrowUpRight className="size-4" />
              </Link>
            )}
          </nav>

          <div className="pt-4 border-t border-[#1e2433]">
            <button
              type="button"
              onClick={logoutUser}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-rose-400 hover:bg-rose-500/10 rounded-[8px] cursor-pointer"
            >
              <LogOut className="size-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: VAULT (Digital Account Credentials) */}
          {activeTab === "vault" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-[#f4f7fb]">
                    Kho tài khoản của tôi ({vault.length})
                  </h1>
                  <p className="text-[13px] text-[#8b97ae] mt-0.5">
                    Toàn bộ thông tin đăng nhập, mã PIN và thời hạn bảo hành được lưu bảo mật tại đây.
                  </p>
                </div>
                <Link href="/products">
                  <Button variant="primary" size="sm">
                    Mua thêm gói mới
                  </Button>
                </Link>
              </div>

              {vault.length === 0 ? (
                <div className="p-10 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-3">
                  <p className="text-[15px] font-semibold text-[#f4f7fb]">
                    Bạn chưa có tài khoản nào trong Kho
                  </p>
                  <p className="text-[13px] text-[#8b97ae]">
                    Sau khi đặt mua gói Gemini Pro, thông tin đăng nhập hoặc trạng thái Add Family sẽ hiển thị ngay tại đây.
                  </p>
                  <Link href="/products">
                    <Button variant="primary" size="sm">
                      Xem gói Gemini Pro
                    </Button>
                  </Link>
                </div>
              ) : (
                vault.map((cred) => {
                const isRevealed = revealedIds.includes(cred.id);
                const planMeta = getAccountTypeLabel(cred.accountType);

                return (
                  <div
                    key={cred.id}
                    className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1e2433]">
                      <div className="flex items-center gap-3">
                        <ServiceArtwork
                          brandCode={cred.brandCode}
                          provider="VAULT"
                          accentHex={cred.accentHex}
                          category="AI_TOOLS"
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-[15px] font-bold text-[#f4f7fb]">
                              {cred.productName}
                            </h2>
                            <Badge variant={planMeta.variant} size="sm">
                              {planMeta.shortLabel}
                            </Badge>
                          </div>
                          <p className="text-[12px] font-mono text-[#8b97ae] mt-0.5">
                            {cred.variantLabel} • Đơn {cred.orderId}
                          </p>
                        </div>
                      </div>

                      <Badge
                        variant={
                          cred.status === "ACTIVE" ? "success" : "warning"
                        }
                        size="sm"
                        dot
                      >
                        {cred.status === "ACTIVE"
                          ? "Đang hoạt động"
                          : "Đang xử lý bảo hành 1-1"}
                      </Badge>
                    </div>

                    {/* Credentials Boxes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-[10px] bg-[#0b0e14] border border-[#1e2433] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-mono uppercase text-[#647087]">
                            Email đăng nhập / Chính chủ
                          </p>
                          <p className="text-[13px] font-mono text-[#f4f7fb] truncate mt-0.5">
                            {cred.loginEmail}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(cred.loginEmail, "Email")}
                          className="p-2 rounded-[8px] hover:bg-[#1a2030] text-[#00d4ff] cursor-pointer shrink-0"
                          title="Sao chép email"
                        >
                          <Copy className="size-4" />
                        </button>
                      </div>

                      {cred.loginPassword && (
                        <div className="p-3 rounded-[10px] bg-[#0b0e14] border border-[#1e2433] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-mono uppercase text-[#647087]">
                              Mật khẩu
                            </p>
                            <p className="text-[13px] font-mono text-[#00d4ff] truncate mt-0.5">
                              {isRevealed
                                ? cred.loginPassword
                                : "••••••••••••••"}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleReveal(cred.id)}
                              className="p-2 rounded-[8px] hover:bg-[#1a2030] text-[#8b97ae] hover:text-[#f4f7fb] cursor-pointer"
                              title="Hiện/Ẩn mật khẩu"
                            >
                              {isRevealed ? (
                                <EyeOff className="size-4" />
                              ) : (
                                <Eye className="size-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                copyValue(cred.loginPassword!, "Mật khẩu")
                              }
                              className="p-2 rounded-[8px] hover:bg-[#1a2030] text-[#00d4ff] cursor-pointer"
                              title="Sao chép mật khẩu"
                            >
                              <Copy className="size-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {cred.profilePin && (
                      <div className="px-3.5 py-2 rounded-[8px] bg-amber-500/10 border border-amber-500/25 text-[12px] font-mono text-amber-300">
                        {cred.profilePin}
                      </div>
                    )}

                    <p className="text-[12px] text-[#8b97ae]">
                      {cred.activationNote}
                    </p>

                    <div className="pt-3 border-t border-[#1e2433] flex flex-wrap items-center justify-between gap-3 text-[12px]">
                      <div className="flex items-center gap-4 text-[#8b97ae] font-mono">
                        <span>Kích hoạt: {formatDate(cred.activatedAt)}</span>
                        <span className="text-emerald-400">
                          Hết hạn: {formatDate(cred.expiresAt)}
                        </span>
                      </div>

                      {cred.hasWarranty === false ? (
                        <Badge variant="warning" size="sm">
                          Gói không áp dụng bảo hành
                        </Badge>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={cred.status === "WARRANTY_REQUESTED"}
                          onClick={() => requestWarranty(cred.id)}
                          leftIcon={<RefreshCw className="size-3.5" />}
                        >
                          {cred.status === "WARRANTY_REQUESTED"
                            ? "Đã gửi yêu cầu bảo hành"
                            : "Báo lỗi đổi mới 1-1"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              }))}
            </div>
          )}

          {/* TAB 2: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-[#f4f7fb]">
                Lịch sử đơn hàng ({orders.length})
              </h1>
              {orders.length === 0 ? (
                <div className="p-10 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-3">
                  <p className="text-[15px] font-semibold text-[#f4f7fb]">
                    Chưa có đơn hàng nào
                  </p>
                  <p className="text-[13px] text-[#8b97ae]">
                    Khi bạn đặt mua gói tài khoản, chi tiết đơn hàng sẽ được lưu lại tại đây.
                  </p>
                  <Link href="/products">
                    <Button variant="primary" size="sm">
                      Đặt mua ngay
                    </Button>
                  </Link>
                </div>
              ) : (
                orders.map((ord) => {
                const st = getOrderStatusBadge(ord.status);
                return (
                  <div
                    key={ord.id}
                    className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1e2433]">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#00d4ff] text-[14px]">
                          {ord.id}
                        </span>
                        <span className="text-[12px] text-[#8b97ae]">
                          {formatDate(ord.createdAt, "datetime")}
                        </span>
                      </div>
                      <Badge variant={st.variant} size="sm" dot>
                        {st.label}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-3.5">
                          <ServiceArtwork
                            brandCode={it.brandCode}
                            provider="ACC"
                            accentHex={it.accentHex}
                            category="AI_TOOLS"
                            size="sm"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] font-semibold text-[#f4f7fb] truncate">
                              {it.productName}
                            </p>
                            <p className="text-[12px] font-mono text-[#8b97ae]">
                              SL: {it.quantity} • {it.variantLabel}
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#cbd5e1] text-[13px]">
                            {formatCurrency(it.unitPrice * it.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#1e2433] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="text-[#8b97ae] font-mono text-[12px]">
                        Email nhận: {ord.deliveryEmail}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#8b97ae]">Tổng thanh toán:</span>
                        <span className="font-mono font-bold text-[16px] text-[#00d4ff]">
                          {formatCurrency(ord.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }))}
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="space-y-5">
              <h1 className="text-2xl font-bold text-[#f4f7fb]">
                Gói tài khoản đã lưu ({wishlistProducts.length})
              </h1>
              {wishlistProducts.length === 0 ? (
                <div className="p-10 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-3">
                  <p className="text-[#8b97ae]">
                    Bạn chưa lưu gói tài khoản yêu thích nào.
                  </p>
                  <Link href="/products">
                    <Button variant="primary" size="sm">
                      Xem kho tài khoản
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === "profile" && (
            <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-6 space-y-5">
              <h1 className="text-xl font-bold text-[#f4f7fb]">
                Thông tin thành viên KT
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                <div className="p-4 rounded-[10px] bg-[#0b0e14] border border-[#1e2433]">
                  <p className="text-[#647087] font-mono text-[11px] uppercase">
                    Họ và tên
                  </p>
                  <p className="font-semibold text-[#f4f7fb] mt-1">
                    {currentUser.fullName}
                  </p>
                </div>
                <div className="p-4 rounded-[10px] bg-[#0b0e14] border border-[#1e2433]">
                  <p className="text-[#647087] font-mono text-[11px] uppercase">
                    Email nhận tài khoản mặc định
                  </p>
                  <p className="font-mono text-[#f4f7fb] mt-1">
                    {currentUser.email}
                  </p>
                </div>
                <div className="p-4 rounded-[10px] bg-[#0b0e14] border border-[#1e2433]">
                  <p className="text-[#647087] font-mono text-[11px] uppercase">
                    Telegram hỗ trợ bảo hành
                  </p>
                  <p className="font-mono text-[#f4f7fb] mt-1">
                    {currentUser.telegramHandle}
                  </p>
                </div>
                <div className="p-4 rounded-[10px] bg-[#0b0e14] border border-[#1e2433]">
                  <p className="text-[#647087] font-mono text-[11px] uppercase">
                    Số dư Ví KT
                  </p>
                  <p className="font-mono font-bold text-emerald-400 mt-1">
                    {formatCurrency(currentUser.walletBalance)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#06070a] p-12 text-center text-[#8b97ae]">
          Đang tải Kho Tài Khoản...
        </div>
      }
    >
      <AccountPortalContent />
    </React.Suspense>
  );
}
