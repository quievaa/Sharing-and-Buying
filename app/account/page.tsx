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
  cn,
  formatCurrency,
  formatDate,
  getAccountTypeLabel,
  getOrderStatusBadge,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/store/product-card";
import { ServiceArtwork } from "@/components/store/service-artwork";
import styles from "./page.module.css";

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
      <div className={styles.unauthState}>
        <h1 className={styles.unauthTitle}>
          Vui lòng đăng nhập để mở Kho Tài Khoản
        </h1>
        <p className={styles.unauthSubtitle}>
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
    <div className={styles.pageShell}>
      <div className={styles.portalLayout}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.profileSummary}>
            <div className={styles.avatarBadge}>
              {currentUser.avatarInitials}
            </div>
            <div className={styles.profileMeta}>
              <p className={styles.profileName}>{currentUser.fullName}</p>
              <Badge variant="brand" size="sm" className={styles.tierBadge}>
                {currentUser.memberTier} MEMBER
              </Badge>
            </div>
          </div>

          {/* Wallet Mini Card */}
          <div className={styles.walletCard}>
            <div className={styles.walletLabel}>
              <Wallet className={styles.walletIcon} />
              <span>Ví KT</span>
            </div>
            <span className={styles.walletAmount}>
              {formatCurrency(currentUser.walletBalance)}
            </span>
          </div>

          <nav className={styles.navList}>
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
                className={cn(
                  styles.navItem,
                  activeTab === item.id
                    ? styles.navItemActive
                    : styles.navItemIdle
                )}
              >
                <span className={styles.navItemLabel}>
                  <item.icon className={styles.navIcon} />
                  {item.label}
                </span>
                {item.count !== undefined && (
                  <span className={styles.navCountBadge}>{item.count}</span>
                )}
              </button>
            ))}

            {currentUser.role === "ADMIN" && (
              <Link href="/admin" className={styles.adminPortalLink}>
                <span className={styles.navItemLabel}>
                  <ShieldCheck className={styles.navIcon} />
                  Quản trị kho tài khoản
                </span>
                <ArrowUpRight className={styles.navIcon} />
              </Link>
            )}
          </nav>

          <div className={styles.sidebarFooter}>
            <button
              type="button"
              onClick={logoutUser}
              className={styles.logoutButton}
            >
              <LogOut className={styles.navIcon} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className={styles.workspace}>
          {/* TAB 1: VAULT (Digital Account Credentials) */}
          {activeTab === "vault" && (
            <div className={styles.sectionStack}>
              <div className={styles.sectionHeaderRow}>
                <div>
                  <h1 className={styles.sectionTitle}>
                    Kho tài khoản của tôi ({vault.length})
                  </h1>
                  <p className={styles.sectionSubtitle}>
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
                <div className={styles.emptyCard}>
                  <p className={styles.emptyTitle}>
                    Bạn chưa có tài khoản nào trong Kho
                  </p>
                  <p className={styles.emptyDescription}>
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
                    <div key={cred.id} className={styles.surfaceCard}>
                      <div className={styles.cardHeader}>
                        <div className={styles.cardIdentity}>
                          <ServiceArtwork
                            brandCode={cred.brandCode}
                            provider="VAULT"
                            accentHex={cred.accentHex}
                            category="AI_TOOLS"
                            size="sm"
                          />
                          <div>
                            <div className={styles.cardTitleRow}>
                              <h2 className={styles.cardTitle}>
                                {cred.productName}
                              </h2>
                              <Badge variant={planMeta.variant} size="sm">
                                {planMeta.shortLabel}
                              </Badge>
                            </div>
                            <p className={styles.cardMeta}>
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
                      <div className={styles.credentialGrid}>
                        <div className={styles.credentialBox}>
                          <div className={styles.credentialField}>
                            <p className={styles.credentialLabel}>
                              Email đăng nhập / Chính chủ
                            </p>
                            <p className={styles.credentialValue}>
                              {cred.loginEmail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyValue(cred.loginEmail, "Email")}
                            className={styles.copyActionButton}
                            title="Sao chép email"
                          >
                            <Copy className={styles.navIcon} />
                          </button>
                        </div>

                        {cred.loginPassword && (
                          <div className={styles.credentialBox}>
                            <div className={styles.credentialField}>
                              <p className={styles.credentialLabel}>Mật khẩu</p>
                              <p className={styles.credentialSecret}>
                                {isRevealed
                                  ? cred.loginPassword
                                  : "••••••••••••••"}
                              </p>
                            </div>
                            <div className={styles.credentialActions}>
                              <button
                                type="button"
                                onClick={() => toggleReveal(cred.id)}
                                className={styles.revealActionButton}
                                title="Hiện/Ẩn mật khẩu"
                              >
                                {isRevealed ? (
                                  <EyeOff className={styles.navIcon} />
                                ) : (
                                  <Eye className={styles.navIcon} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  copyValue(cred.loginPassword!, "Mật khẩu")
                                }
                                className={styles.copyActionButton}
                                title="Sao chép mật khẩu"
                              >
                                <Copy className={styles.navIcon} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {cred.profilePin && (
                        <div className={styles.profilePinBanner}>
                          {cred.profilePin}
                        </div>
                      )}

                      <p className={styles.activationNote}>
                        {cred.activationNote}
                      </p>

                      <div className={styles.vaultCardFooter}>
                        <div className={styles.vaultDateGroup}>
                          <span>Kích hoạt: {formatDate(cred.activatedAt)}</span>
                          <span className={styles.expiryDate}>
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
                            leftIcon={<RefreshCw className={styles.smallIcon} />}
                          >
                            {cred.status === "WARRANTY_REQUESTED"
                              ? "Đã gửi yêu cầu bảo hành"
                              : "Báo lỗi đổi mới 1-1"}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: ORDERS */}
          {activeTab === "orders" && (
            <div className={styles.sectionStack}>
              <h1 className={styles.sectionTitle}>
                Lịch sử đơn hàng ({orders.length})
              </h1>
              {orders.length === 0 ? (
                <div className={styles.emptyCard}>
                  <p className={styles.emptyTitle}>Chưa có đơn hàng nào</p>
                  <p className={styles.emptyDescription}>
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
                    <div key={ord.id} className={styles.surfaceCard}>
                      <div className={styles.cardHeaderCenter}>
                        <div className={styles.orderIdRow}>
                          <span className={styles.orderCode}>{ord.id}</span>
                          <span className={styles.orderTimestamp}>
                            {formatDate(ord.createdAt, "datetime")}
                          </span>
                        </div>
                        <Badge variant={st.variant} size="sm" dot>
                          {st.label}
                        </Badge>
                      </div>

                      <div className={styles.orderItemList}>
                        {ord.items.map((it, idx) => (
                          <div key={idx} className={styles.orderItemRow}>
                            <ServiceArtwork
                              brandCode={it.brandCode}
                              provider="ACC"
                              accentHex={it.accentHex}
                              category="AI_TOOLS"
                              size="sm"
                            />
                            <div className={styles.orderItemMeta}>
                              <p className={styles.orderItemName}>
                                {it.productName}
                              </p>
                              <p className={styles.orderItemSub}>
                                SL: {it.quantity} • {it.variantLabel}
                              </p>
                            </div>
                            <span className={styles.orderItemPrice}>
                              {formatCurrency(it.unitPrice * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className={styles.orderCardFooter}>
                        <span className={styles.deliveryEmail}>
                          Email nhận: {ord.deliveryEmail}
                        </span>
                        <div className={styles.orderTotalGroup}>
                          <span className={styles.orderTotalLabel}>
                            Tổng thanh toán:
                          </span>
                          <span className={styles.orderTotalValue}>
                            {formatCurrency(ord.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className={styles.wishlistSection}>
              <h1 className={styles.sectionTitle}>
                Gói tài khoản đã lưu ({wishlistProducts.length})
              </h1>
              {wishlistProducts.length === 0 ? (
                <div className={styles.emptyCard}>
                  <p className={styles.emptyMuted}>
                    Bạn chưa lưu gói tài khoản yêu thích nào.
                  </p>
                  <Link href="/products">
                    <Button variant="primary" size="sm">
                      Xem kho tài khoản
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className={styles.wishlistGrid}>
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === "profile" && (
            <div className={styles.profilePanel}>
              <h1 className={styles.profilePanelTitle}>
                Thông tin thành viên KT
              </h1>
              <div className={styles.profileInfoGrid}>
                <div className={styles.profileInfoTile}>
                  <p className={styles.profileInfoLabel}>Họ và tên</p>
                  <p className={styles.profileInfoValue}>
                    {currentUser.fullName}
                  </p>
                </div>
                <div className={styles.profileInfoTile}>
                  <p className={styles.profileInfoLabel}>
                    Email nhận tài khoản mặc định
                  </p>
                  <p className={styles.profileInfoMono}>{currentUser.email}</p>
                </div>
                <div className={styles.profileInfoTile}>
                  <p className={styles.profileInfoLabel}>
                    Telegram hỗ trợ bảo hành
                  </p>
                  <p className={styles.profileInfoMono}>
                    {currentUser.telegramHandle}
                  </p>
                </div>
                <div className={styles.profileInfoTile}>
                  <p className={styles.profileInfoLabel}>Số dư Ví KT</p>
                  <p className={styles.profileInfoBalance}>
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
        <div className={styles.loadingFallback}>
          Đang tải Kho Tài Khoản...
        </div>
      }
    >
      <AccountPortalContent />
    </React.Suspense>
  );
}
