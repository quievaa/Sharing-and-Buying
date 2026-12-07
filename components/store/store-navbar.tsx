"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  KeyRound,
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

export function StoreNavbar() {
  const pathname = usePathname() ?? "";
  const { currentUser, cartCount, wishlist, setCartOpen, logoutUser } =
    useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = React.useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = React.useState(false);

  const navLinks = [
    { label: "Trang chủ", href: "/", icon: Home },
    { label: "Kho tài khoản", href: "/products", icon: LayoutGrid },
    { label: "Mua chung (Share)", href: "/sharing", icon: Users },
    { label: "Flash Sale", href: "/products?sale=true", icon: Zap },
    { label: "Bảo hành", href: "/support", icon: HelpCircle },
  ];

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
      <header className="sticky top-0 z-40 w-full h-[80px] bg-[#06070a]/90 backdrop-blur-md border-b border-[#1e2433] transition-all">
        <div className="max-w-[1440px] mx-auto h-full px-5 lg:px-12 flex items-center justify-between gap-4">
          {/* Brand Block */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="size-[40px] rounded-[10px] bg-gradient-to-br from-[#00d4ff] to-[#0284c7] flex items-center justify-center text-[#031018] shadow-[0_0_20px_rgba(0,212,255,0.3)] transition-transform group-hover:scale-105 font-mono font-black text-[16px] tracking-tighter">
                KT
              </div>
              <div className="flex flex-col">
                <span className="text-[20px] font-bold tracking-tight text-[#f4f7fb] leading-none">
                  KT <span className="text-[#00d4ff]">Store</span>
                </span>
                <span className="text-[10px] font-mono font-medium text-[#8b97ae] tracking-widest uppercase mt-1">
                  Sharing & Buying Accounts
                </span>
              </div>
            </Link>

            <span className="hidden 2xl:inline-flex items-center px-2.5 py-0.5 rounded-[100px] text-[10px] font-mono font-semibold bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/25 ml-1 whitespace-nowrap">
              GIAO TỰ ĐỘNG 24/7
            </span>
          </div>

          {/* Center Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {navLinks.map((item) => {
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
                  className={cn(
                    "px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap",
                    isActive
                      ? "text-[#00d4ff] bg-[#00d4ff]/10 font-semibold border border-[#00d4ff]/20"
                      : "text-[#94a3b8] hover:text-[#f4f7fb] hover:bg-[#11141c]"
                  )}
                >
                  {item.label === "Flash Sale" && (
                    <Zap className="size-3.5 text-amber-400 fill-amber-400" />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/products"
              title="Tìm tài khoản"
              className="size-10 rounded-[8px] border border-[#1e2433] bg-[#0e1118] flex items-center justify-center text-[#94a3b8] hover:text-[#00d4ff] hover:border-[#00d4ff]/40 transition-colors"
            >
              <Search className="size-4.5" />
            </Link>

            <Link
              href="/account?tab=wishlist"
              title="Tài khoản đã lưu"
              className="relative size-10 rounded-[8px] border border-[#1e2433] bg-[#0e1118] flex items-center justify-center text-[#94a3b8] hover:text-[#00d4ff] hover:border-[#00d4ff]/40 transition-colors"
            >
              <Heart className="size-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1e2433] border border-[#00d4ff]/50 text-[#00d4ff] text-[10px] font-mono font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Mở giỏ hàng"
              className="relative h-10 px-3 rounded-[8px] border border-[#00d4ff]/30 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/18 text-[#00d4ff] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="size-4.5" />
              <span className="text-[13px] font-semibold">Giỏ hàng</span>
              <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#00d4ff] text-[#031018] text-[11px] font-mono font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-[100px] border border-[#1e2433] bg-[#11141c] hover:border-[#2d364c] transition-colors cursor-pointer"
                >
                  <div className="relative size-[30px] rounded-full bg-gradient-to-br from-[#00d4ff] to-[#2563eb] text-[#031018] font-bold text-[12px] flex items-center justify-center">
                    {currentUser.avatarInitials}
                    <span className="absolute bottom-0 right-0 size-2 rounded-full bg-emerald-400 ring-2 ring-[#11141c]" />
                  </div>
                  <div className="text-left hidden xl:block">
                    <p className="text-[12px] font-semibold text-[#f4f7fb] leading-none max-w-[115px] truncate">
                      {currentUser.fullName}
                    </p>
                    <p className="text-[10px] font-mono text-[#00d4ff] mt-0.5">
                      Số dư: {formatCurrency(currentUser.walletBalance)}
                    </p>
                  </div>
                  <ChevronDown className="size-3.5 text-[#8b97ae]" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#11141c] rounded-[12px] border border-[#252d40] shadow-[0_20px_50px_rgba(0,0,0,0.75)] py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#1e2433]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-semibold text-[#f4f7fb] truncate">
                          {currentUser.fullName}
                        </p>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#00d4ff]/15 text-[#00d4ff]">
                          {currentUser.memberTier}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-emerald-400 mt-1">
                        Ví KT: {formatCurrency(currentUser.walletBalance)}
                      </p>
                    </div>

                    <Link
                      href="/account?tab=vault"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-semibold text-[#f4f7fb] hover:bg-[#181d29]"
                    >
                      <Key className="size-4 text-[#00d4ff]" />
                      <span>Kho tài khoản đã mua</span>
                    </Link>

                    <Link
                      href="/account?tab=orders"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#cbd5e1] hover:bg-[#181d29] hover:text-[#f4f7fb]"
                    >
                      <User className="size-4 text-[#8b97ae]" />
                      <span>Lịch sử đơn hàng & Hồ sơ</span>
                    </Link>

                    {currentUser.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-semibold text-[#00d4ff] hover:bg-[#00d4ff]/10"
                      >
                        <ShieldCheck className="size-4" />
                        <span>Quản trị kho tài khoản</span>
                      </Link>
                    )}

                    <div className="h-px bg-[#1e2433] my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setLogoutModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-rose-400 hover:bg-rose-500/10 cursor-pointer text-left"
                    >
                      <LogOut className="size-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/login">
                  <Button variant="outline" size="sm" className="whitespace-nowrap">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm" className="whitespace-nowrap">
                    Đăng ký
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Giỏ hàng"
              className="relative size-10 rounded-[8px] border border-[#00d4ff]/30 bg-[#00d4ff]/10 text-[#00d4ff] flex items-center justify-center"
            >
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00d4ff] text-[#031018] text-[10px] font-mono font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu"
              className="p-2 rounded-[8px] text-[#cbd5e1] hover:bg-[#141822]"
            >
              {mobileMenuOpen ? (
                <X className="size-6" />
              ) : (
                <Menu className="size-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0b0e14] border-b border-[#1e2433] px-5 py-4 space-y-3">
            <div className="space-y-1">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[14px] text-[#cbd5e1] hover:bg-[#141822] hover:text-[#f4f7fb]"
                >
                  <item.icon className="size-4 text-[#00d4ff]" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <div className="h-px bg-[#1e2433]" />
            {currentUser ? (
              <div className="space-y-2">
                <Link
                  href="/account?tab=vault"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-[14px] text-[#f4f7fb] font-medium"
                >
                  <Key className="size-4 text-[#00d4ff]" />
                  <span>Kho tài khoản đã mua</span>
                </Link>
                {currentUser.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-[14px] text-[#00d4ff] font-semibold"
                  >
                    <ShieldCheck className="size-4" />
                    <span>Quản trị kho</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" className="w-full">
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
        <p className="text-[13px] text-[#8b97ae]">
          Bạn cần đăng nhập lại để truy cập Kho tài khoản đã mua và gửi yêu cầu bảo hành 1 đổi 1.
        </p>
      </Modal>
    </>
  );
}
