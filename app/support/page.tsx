"use client";

import * as React from "react";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  KeyRound,
  Send,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/context/store-context";
import { SHOP_CONFIG } from "@/lib/shop-config";
import styles from "./page.module.css";

export default function SupportPage() {
  const { orders, pushToast } = useStore();
  const [lookupCode, setLookupCode] = React.useState("");
  const [lookupResult, setLookupResult] = React.useState<string | null>(null);

  const [contactName, setContactName] = React.useState("");
  const [contactTelegram, setContactTelegram] = React.useState("");
  const [contactTopic, setContactTopic] = React.useState(
    "Bảo hành đổi mới tài khoản 1-1"
  );
  const [contactMsg, setContactMsg] = React.useState("");

  function handleWarrantyLookup(e: React.FormEvent) {
    e.preventDefault();
    const q = lookupCode.trim().toUpperCase();
    if (!q) return;
    const found = orders.find(
      (o) =>
        o.id.toUpperCase() === q ||
        o.deliveryEmail.toUpperCase() === q ||
        o.contactTelegram.toUpperCase() === q
    );
    if (found) {
      setLookupResult(
        `Đơn hàng ${found.id} (${found.deliveryEmail}) — Đang được ghi nhận trên hệ thống bảo hành KT.`
      );
    } else {
      setLookupResult(
        `Chưa tìm thấy mã "${q}". Hãy kiểm tra lại mã đơn hàng được cấp sau khi thanh toán hoặc email mua hàng.`
      );
    }
  }

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactTelegram.trim()) return;
    pushToast({
      title: "Đã tiếp nhận yêu cầu bảo hành / hỗ trợ",
      description: `Nhân viên KT sẽ nhắn qua Telegram ${contactTelegram} trong 5 - 10 phút.`,
      variant: "success",
    });
    setContactName("");
    setContactTelegram("");
    setContactMsg("");
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageContainer}>
        <div className={styles.heroHeader}>
          <Badge variant="brand" size="md">
            BẢO HÀNH FULL TIME 1 ĐỔI 1 — HỖ TRỢ 24/7
          </Badge>
          <h1 className={styles.heroTitle}>
            Trung tâm Bảo hành & Hỗ trợ KT
          </h1>
          <p className={styles.heroSubtitle}>
            Tra cứu thời hạn bảo hành tài khoản theo mã đơn/email hoặc gửi yêu cầu đổi mới tức thì nếu gặp sự cố đăng nhập.
          </p>
        </div>

        <section id="warranty" className={styles.warrantyCard}>
          <div className={styles.warrantyHeader}>
            <div className={styles.warrantyIconBadge}>
              <ShieldCheck className={styles.warrantyShieldIcon} />
            </div>
            <div>
              <h2 className={styles.warrantyTitle}>
                Tra cứu đơn hàng & hạn bảo hành tài khoản
              </h2>
              <p className={styles.warrantySubtitle}>
                Nhập mã đơn hàng (VD: ORD-KT-xxxxxx), email mua hàng hoặc Telegram
              </p>
            </div>
          </div>

          <form onSubmit={handleWarrantyLookup} className={styles.lookupForm}>
            <div className={styles.lookupInputWrap}>
              <Input
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Nhập mã đơn hàng hoặc email của bạn..."
                leftIcon={<Search className={styles.lookupSearchIcon} />}
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              className={styles.lookupSubmitButton}
            >
              Kiểm tra ngay
            </Button>
          </form>

          {lookupResult && (
            <div className={styles.lookupResultBox}>
              <CheckCircle2 className={styles.lookupCheckIcon} />
              <span>{lookupResult}</span>
            </div>
          )}
        </section>

        <section id="rules" className={styles.policiesGrid}>
          <div className={styles.policyCard}>
            <RefreshCw className={styles.policyIcon} />
            <h3 className={styles.policyTitle}>Bảo hành gói Add Family</h3>
            <p className={styles.policyDescription}>
              Áp dụng bảo hành Full thời hạn 1 đổi 1 cho gói Add Family chính chủ. Gói Cấp Gmail riêng chỉ bao đăng nhập lần đầu (không bảo hành).
            </p>
          </div>
          <div className={styles.policyCard}>
            <KeyRound className={styles.policyIcon} />
            <h3 className={styles.policyTitle}>Quy định gói Share Slot</h3>
            <p className={styles.policyDescription}>
              Không tự ý đổi mật khẩu, email hay cài đặt gói của tài khoản dùng chung để đảm bảo quyền lợi cho mọi thành viên.
            </p>
          </div>
          <div className={styles.policyCard}>
            <Clock className={styles.policyIcon} />
            <h3 className={styles.policyTitle}>Nhắc gia hạn tự động</h3>
            <p className={styles.policyDescription}>
              Hệ thống tự động gửi thông báo trước 5 ngày hết hạn giúp bạn gia hạn liền mạch không mất dữ liệu hay lịch sử xem.
            </p>
          </div>
        </section>

        <section id="contact" className={styles.contactSection}>
          <div className={styles.contactIntro}>
            <h2 className={styles.contactTitle}>
              Cần đổi tài khoản lỗi hoặc mua gói cho Team?
            </h2>
            <p className={styles.contactDescription}>
              Gửi yêu cầu trực tiếp tại đây hoặc nhắn Telegram hỗ trợ 24/7. Chúng tôi xử lý bảo hành và báo giá nhóm cực nhanh.
            </p>
            <div className={styles.contactChannelsCard}>
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.telegramLink}
              >
                <Send className={styles.sendIconAccent} />
                <span>Telegram Support: {SHOP_CONFIG.telegramUsername} (24/7)</span>
              </a>
              <p className={styles.contactEmailMeta}>
                Email: {SHOP_CONFIG.supportEmail} • Thời gian phản hồi trung bình: 5 phút
              </p>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className={styles.contactForm}>
            <div className={styles.contactFieldsGrid}>
              <Input
                label="Tên của bạn"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nguyễn Văn A"
              />
              <Input
                label="Telegram (@username hoặc SĐT)"
                required
                value={contactTelegram}
                onChange={(e) => setContactTelegram(e.target.value)}
                placeholder="@username"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>
                Vấn đề cần hỗ trợ
              </label>
              <select
                value={contactTopic}
                onChange={(e) => setContactTopic(e.target.value)}
                className={styles.topicSelect}
              >
                <option>Bảo hành đổi mới tài khoản 1-1</option>
                <option>Hỗ trợ nhận mã OTP / Household Netflix</option>
                <option>Mua số lượng lớn cho công ty / lớp học</option>
                <option>Yêu cầu thêm nền tảng mới</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>
                Mô tả chi tiết (kèm mã đơn hàng nếu có)
              </label>
              <textarea
                rows={4}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Nhập mã đơn hàng hoặc nội dung cần hỗ trợ..."
                className={styles.messageTextarea}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              rightIcon={<Send className={styles.sendIconButton} />}
            >
              Gửi yêu cầu ngay
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
