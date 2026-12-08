import * as React from "react";
import Link from "next/link";
import { ShieldCheck, Zap, Send, Mail, MessageSquare } from "lucide-react";
import { SHOP_CONFIG } from "@/lib/shop-config";
import styles from "./store-footer.module.css";

const FOOTER_GROUPS = [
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

export function StoreFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topGrid}>
          <div className={styles.brandColumn}>
            <Link href="/" className={styles.brandLink}>
              <div className={styles.brandBadge}>KT</div>
              <span className={styles.brandName}>
                KT <span className={styles.brandAccent}>Store</span>
              </span>
            </Link>

            <p className={styles.brandDescription}>
              Nền tảng mua bán & chia sẻ tài khoản công nghệ bản quyền (hiện mở bán Gemini Pro + 2TB Google One và sẵn sàng mở rộng thêm dịch vụ mới). Bảo hành toàn thời hạn.
            </p>

            <div className={styles.contactList}>
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.telegramLink}
              >
                <Send className={styles.contactIcon} />
                <span className={styles.telegramText}>
                  Telegram Support: {SHOP_CONFIG.telegramUsername} (24/7)
                </span>
              </a>
              <div className={styles.contactRow}>
                <Mail className={styles.contactIcon} />
                <span className={styles.contactEmail}>{SHOP_CONFIG.supportEmail}</span>
              </div>
              <div className={styles.contactNoteRow}>
                <MessageSquare className={styles.contactIcon} />
                <span className={styles.contactNote}>
                  Hỗ trợ Add Family & bảo hành 1-1 nhanh qua Telegram
                </span>
              </div>
            </div>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title} className={styles.linkGroup}>
              <h4 className={styles.linkGroupTitle}>{group.title}</h4>
              <ul className={styles.linkList}>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={styles.footerLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.trustBar}>
          <div className={styles.trustItem}>
            <div className={styles.trustIconBadge}>
              <Zap className={styles.trustIcon} />
            </div>
            <div>
              <p className={styles.trustTitle}>Giao tài khoản tự động 30 giây</p>
              <p className={styles.trustSubtitle}>
                Thanh toán VietQR là nhận ngay thông tin trong Kho Tài Khoản
              </p>
            </div>
          </div>

          <div className={styles.trustItem}>
            <div className={styles.trustIconBadge}>
              <ShieldCheck className={styles.trustIcon} />
            </div>
            <div>
              <p className={styles.trustTitle}>Bảo hành 1 đổi 1 Full thời hạn</p>
              <p className={styles.trustSubtitle}>
                Hoàn tiền theo ngày còn lại nếu không khắc phục được trong 24h
              </p>
            </div>
          </div>

          <div className={styles.versionBadge}>KT Digital Accounts v2.0</div>
        </div>

        <div className={styles.bottomBar}>
          <p>© 2026 KT — Sharing & Buying Digital Accounts.</p>
          <p className={styles.bottomTagline}>
            Tài khoản số chính hãng • Minh bạch • Tiết kiệm đến 85%.
          </p>
        </div>
      </div>
    </footer>
  );
}
