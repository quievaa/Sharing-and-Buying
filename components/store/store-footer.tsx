import * as React from "react";
import Link from "next/link";
import { KeyRound, ShieldCheck, Zap, Send, Mail, MessageSquare } from "lucide-react";
import { SHOP_CONFIG } from "@/lib/shop-config";

export function StoreFooter() {
  const footerGroups = [
    {
      title: "Sản phẩm & Dịch vụ",
      links: [
        { label: "Gemini Pro (Add Family & Cấp Mail)", href: "/products/acc-gemini-pro" },
        { label: "Nhóm mua chung Gemini Family", href: "/sharing" },
        { label: "Kho tài khoản đang mở bán", href: "/products" },
      ],
    },
    {
      title: "Quản lý tài khoản",
      links: [
        { label: "Kho tài khoản đã mua", href: "/account?tab=vault" },
        { label: "Lịch sử đơn hàng", href: "/account?tab=orders" },
        { label: "Quản trị & Thêm sản phẩm", href: "/admin" },
      ],
    },
    {
      title: "Chính sách & Bảo hành",
      links: [
        { label: "Bảo hành Full Time 1 đổi 1", href: "/support#warranty" },
        { label: "Quy định sử dụng gói dùng chung", href: "/support#rules" },
        { label: "Chính sách hoàn tiền minh bạch", href: "/support#warranty" },
        { label: "Hướng dẫn nhận lời mời Family", href: "/support" },
      ],
    },
    {
      title: "Hỗ trợ nhanh 24/7",
      links: [
        { label: "Tra cứu đơn hàng & hạn dùng", href: "/support#warranty" },
        { label: "Báo lỗi tài khoản cần đổi mới", href: "/support#contact" },
        { label: "Nâng cấp cho doanh nghiệp / Team", href: "/support#contact" },
        { label: "Tài khoản yêu thích", href: "/account?tab=wishlist" },
      ],
    },
  ];

  return (
    <footer className="w-full bg-[#06070a] border-t border-[#1e2433] pt-14 pb-8 text-[#8b97ae] text-[13px]">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="size-[36px] rounded-[10px] bg-gradient-to-br from-[#00d4ff] to-[#0284c7] flex items-center justify-center text-[#031018] font-mono font-black text-[15px] tracking-tighter">
                KT
              </div>
              <span className="text-[20px] font-bold tracking-tight text-[#f4f7fb]">
                KT <span className="text-[#00d4ff]">Store</span>
              </span>
            </Link>

            <p className="text-[13px] leading-relaxed text-[#8b97ae] max-w-sm">
              Nền tảng mua bán & chia sẻ tài khoản công nghệ bản quyền (hiện mở bán Gemini Pro + 2TB Google One và sẵn sàng mở rộng thêm dịch vụ mới). Bảo hành toàn thời hạn.
            </p>

            <div className="pt-2 space-y-2">
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-[#f4f7fb] hover:text-[#00d4ff] transition-colors"
              >
                <Send className="size-4 text-[#00d4ff]" />
                <span className="font-mono font-semibold text-[13px]">
                  Telegram Support: {SHOP_CONFIG.telegramUsername} (24/7)
                </span>
              </a>
              <div className="flex items-center gap-2.5 text-[#cbd5e1]">
                <Mail className="size-4 text-[#00d4ff]" />
                <span className="text-[13px]">{SHOP_CONFIG.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#8b97ae]">
                <MessageSquare className="size-4 text-[#00d4ff]" />
                <span className="text-[12px]">
                  Hỗ trợ Add Family & bảo hành 1-1 nhanh qua Telegram
                </span>
              </div>
            </div>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h4 className="font-semibold text-[#f4f7fb] text-[14px]">
                {group.title}
              </h4>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="hover:text-[#00d4ff] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="py-6 border-t border-[#1e2433] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/25 flex items-center justify-center text-[#00d4ff]">
              <Zap className="size-4" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#f4f7fb]">
                Giao tài khoản tự động 30 giây
              </p>
              <p className="text-[11px] text-[#8b97ae]">
                Thanh toán VietQR là nhận ngay thông tin trong Kho Tài Khoản
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="size-9 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/25 flex items-center justify-center text-[#00d4ff]">
              <ShieldCheck className="size-4" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#f4f7fb]">
                Bảo hành 1 đổi 1 Full thời hạn
              </p>
              <p className="text-[11px] text-[#8b97ae]">
                Hoàn tiền theo ngày còn lại nếu không khắc phục được trong 24h
              </p>
            </div>
          </div>

          <div className="px-3 py-1 bg-[#11141c] rounded-full border border-[#1e2433] text-[11px] font-mono text-[#cbd5e1]">
            KT Digital Accounts v2.0
          </div>
        </div>

        <div className="pt-6 border-t border-[#1e2433] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <p>© 2026 KT — Sharing & Buying Digital Accounts.</p>
          <p className="text-[#647087]">
            Tài khoản số chính hãng • Minh bạch • Tiết kiệm đến 85%.
          </p>
        </div>
      </div>
    </footer>
  );
}
