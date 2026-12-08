"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutGrid,
  Users,
  Zap,
  HelpCircle,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  ShieldCheck,
  Key,
  LogOut,
  ChevronDown,
  Search,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/context/store-context";
import styles from "./store-navbar.module.css";

const NAV_LINKS = [
  { label: "Trang chủ", href: "/", icon: Home },
  { label: "Kho tài khoản", href: "/products", icon: LayoutGrid },
  { label: "Mua chung (Share)", href: "/sharing", icon: Users },
  { label: "Flash Sale", href: "/products?sale=true", icon: Zap },
  { label: "Bảo hành", href: "/support", icon: HelpCircle },
];

export function StoreNavbar() {
  const pathname = usePathname() ?? "";
  const { currentUser, cartCount, wishlist, setCartOpen, logoutUser } =
    useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = React.useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = React.useState(false);

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.brandGroup}>
            <Link href="/" className={styles.brandLink}>
              <div className={styles.brandBadge}>KT</div>
              <div className={styles.brandTextStack}>
                <span className={styles.brandName}>
                  KT <span className={styles.brandAccent}>Store</span>
                </span>
                <span className={styles.brandSubtitle}>
                  Sharing & Buying Accounts
                </span>
              </div>
            </Link>

            <span className={styles.deliveryPill}>GIAO TỰ ĐỘNG 24/7</span>
          </div>

          <nav className={styles.desktopNav}>
            {NAV_LINKS.map((item) => {
              const baseHref = item.href.split("?")[0];
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.includes("?")
                  ? false
                  : pathname.startsWith(baseHref);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(styles.navLink, isActive && styles.navLinkActive)}
                >
                  {item.label === "Flash Sale" && (
                    <Zap className={styles.flashIcon} />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.desktopActions}>
            <Link
              href="/products"
              title="Tìm tài khoản"
              className={styles.iconLink}
            >
              <Search className={styles.iconMd} />
            </Link>

            <Link
              href="/account?tab=wishlist"
              title="Tài khoản đã lưu"
              className={styles.iconLink}
            >
              <Heart className={styles.iconMd} />
              {wishlist.length > 0 && (
                <span className={styles.wishlistCount}>{wishlist.length}</span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Mở giỏ hàng"
              className={styles.cartButton}
            >
              <ShoppingBag className={styles.iconMd} />
              <span className={styles.cartLabel}>Giỏ hàng</span>
              <span className={styles.cartCountBadge}>{cartCount}</span>
            </button>

            {currentUser ? (
              <div className={styles.profileContainer} ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className={styles.profileTrigger}
                >
                  <div className={styles.avatarCircle}>
                    {currentUser.avatarInitials}
                    <span className={styles.avatarOnlineDot} />
                  </div>
                  <div className={styles.profileMeta}>
                    <p className={styles.profileName}>{currentUser.fullName}</p>
                    <p className={styles.profileBalance}>
                      Số dư: {formatCurrency(currentUser.walletBalance)}
                    </p>
                  </div>
                  <ChevronDown className={styles.chevronIcon} />
                </button>

                {profileDropdownOpen && (
                  <div className={styles.dropdownMenu}>
                    <div className={styles.dropdownHeader}>
                      <div className={styles.dropdownUserRow}>
                        <p className={styles.dropdownUserName}>
                          {currentUser.fullName}
                        </p>
                        <span className={styles.tierBadge}>
                          {currentUser.memberTier}
                        </span>
                      </div>
                      <p className={styles.dropdownWallet}>
                        Ví KT: {formatCurrency(currentUser.walletBalance)}
                      </p>
                    </div>

                    <Link
                      href="/account?tab=vault"
                      onClick={() => setProfileDropdownOpen(false)}
                      className={styles.dropdownItemPrimary}
                    >
                      <Key className={styles.menuIconBrand} />
                      <span>Kho tài khoản đã mua</span>
                    </Link>

                    <Link
                      href="/account?tab=orders"
                      onClick={() => setProfileDropdownOpen(false)}
                      className={styles.dropdownItem}
                    >
                      <User className={styles.menuIconMuted} />
                      <span>Lịch sử đơn hàng & Hồ sơ</span>
                    </Link>

                    {currentUser.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className={styles.dropdownItemAdmin}
                      >
                        <ShieldCheck className={styles.menuIconBase} />
                        <span>Quản trị kho tài khoản</span>
                      </Link>
                    )}

                    <div className={styles.dropdownDivider} />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setLogoutModalOpen(true);
                      }}
                      className={styles.logoutButton}
                    >
                      <LogOut className={styles.menuIconBase} />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className={styles.authButtons}>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className={styles.nowrapButton}
                  >
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    variant="primary"
                    size="sm"
                    className={styles.nowrapButton}
                  >
                    Đăng ký
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className={styles.mobileControls}>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Giỏ hàng"
              className={styles.mobileCartButton}
            >
              <ShoppingBag className={styles.mobileCartIcon} />
              {cartCount > 0 && (
                <span className={styles.mobileCartCount}>{cartCount}</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu"
              className={styles.mobileMenuButton}
            >
              {mobileMenuOpen ? (
                <X className={styles.mobileMenuIcon} />
              ) : (
                <Menu className={styles.mobileMenuIcon} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className={styles.mobileDrawer}>
            <div className={styles.mobileNavList}>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={styles.mobileNavLink}
                >
                  <item.icon className={styles.menuIconBrand} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <div className={styles.mobileDivider} />
            {currentUser ? (
              <div className={styles.mobileAccountList}>
                <Link
                  href="/account?tab=vault"
                  onClick={() => setMobileMenuOpen(false)}
                  className={styles.mobileAccountLink}
                >
                  <Key className={styles.menuIconBrand} />
                  <span>Kho tài khoản đã mua</span>
                </Link>
                {currentUser.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={styles.mobileAdminLink}
                  >
                    <ShieldCheck className={styles.menuIconBase} />
                    <span>Quản trị kho</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className={styles.mobileAuthGrid}>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="outline"
                    size="sm"
                    className={styles.fullWidthButton}
                  >
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="primary"
                    size="sm"
                    className={styles.fullWidthButton}
                  >
                    Đăng ký
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Xác nhận đăng xuất"
        description="Bạn có chắc chắn muốn đăng xuất khỏi tài khoản KT?"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLogoutModalOpen(false)}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                logoutUser();
                setLogoutModalOpen(false);
              }}
            >
              Đăng xuất
            </Button>
          </>
        }
      >
        <p className={styles.logoutCopy}>
          Bạn cần đăng nhập lại để truy cập Kho tài khoản đã mua và gửi yêu cầu bảo hành 1 đổi 1.
        </p>
      </Modal>
    </>
  );
}
