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
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-12 px-5 lg:px-12">
      <div className="max-w-[1200px] mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="brand" size="md">
            BẢO HÀNH FULL TIME 1 ĐỔI 1 — HỖ TRỢ 24/7
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Trung tâm Bảo hành & Hỗ trợ KT
          </h1>
          <p className="text-[14px] text-[#8b97ae]">
            Tra cứu thời hạn bảo hành tài khoản theo mã đơn/email hoặc gửi yêu cầu đổi mới tức thì nếu gặp sự cố đăng nhập.
          </p>
        </div>

        {/* Warranty Lookup */}
        <section
          id="warranty"
          className="bg-[#11141c] border border-[#232a3c] rounded-[16px] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-[10px] bg-[#00d4ff]/12 border border-[#00d4ff]/30 text-[#00d4ff] flex items-center justify-center">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Tra cứu đơn hàng & hạn bảo hành tài khoản
              </h2>
              <p className="text-[12px] text-[#8b97ae]">
                Nhập mã đơn hàng (VD: ORD-KT-xxxxxx), email mua hàng hoặc Telegram
              </p>
            </div>
          </div>

          <form
            onSubmit={handleWarrantyLookup}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1">
              <Input
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Nhập mã đơn hàng hoặc email của bạn..."
                leftIcon={<Search className="size-4" />}
              />
            </div>
            <Button type="submit" variant="primary" className="sm:w-44">
              Kiểm tra ngay
            </Button>
          </form>

          {lookupResult && (
            <div className="p-4 rounded-[10px] bg-[#0b0e14] border border-[#00d4ff]/30 flex items-start gap-2.5 text-[13px] text-[#cbd5e1]">
              <CheckCircle2 className="size-4.5 text-[#00d4ff] shrink-0 mt-0.5" />
              <span>{lookupResult}</span>
            </div>
          )}
        </section>

        {/* Policies */}
        <section id="rules" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-2.5">
            <RefreshCw className="size-6 text-[#00d4ff]" />
            <h3 className="text-[16px] font-bold">Bảo hành gói Add Family</h3>
            <p className="text-[13px] text-[#8b97ae] leading-relaxed">
              Áp dụng bảo hành Full thời hạn 1 đổi 1 cho gói Add Family chính chủ. Gói Cấp Gmail riêng chỉ bao đăng nhập lần đầu (không bảo hành).
            </p>
          </div>
          <div className="p-6 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-2.5">
            <KeyRound className="size-6 text-[#00d4ff]" />
            <h3 className="text-[16px] font-bold">Quy định gói Share Slot</h3>
            <p className="text-[13px] text-[#8b97ae] leading-relaxed">
              Không tự ý đổi mật khẩu, email hay cài đặt gói của tài khoản dùng chung để đảm bảo quyền lợi cho mọi thành viên.
            </p>
          </div>
          <div className="p-6 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-2.5">
            <Clock className="size-6 text-[#00d4ff]" />
            <h3 className="text-[16px] font-bold">Nhắc gia hạn tự động</h3>
            <p className="text-[13px] text-[#8b97ae] leading-relaxed">
              Hệ thống tự động gửi thông báo trước 5 ngày hết hạn giúp bạn gia hạn liền mạch không mất dữ liệu hay lịch sử xem.
            </p>
          </div>
        </section>

        {/* Contact Form */}
        <section
          id="contact"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl font-bold">
              Cần đổi tài khoản lỗi hoặc mua gói cho Team?
            </h2>
            <p className="text-[14px] text-[#8b97ae] leading-relaxed">
              Gửi yêu cầu trực tiếp tại đây hoặc nhắn Telegram hỗ trợ 24/7. Chúng tôi xử lý bảo hành và báo giá nhóm cực nhanh.
            </p>
            <div className="p-5 rounded-[12px] bg-[#11141c] border border-[#1e2433] space-y-2 text-[13px]">
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[#f4f7fb] hover:text-[#00d4ff] font-mono font-bold transition-colors"
              >
                <Send className="size-4 text-[#00d4ff]" />
                <span>Telegram Support: {SHOP_CONFIG.telegramUsername} (24/7)</span>
              </a>
              <p className="text-[#8b97ae]">
                Email: {SHOP_CONFIG.supportEmail} • Thời gian phản hồi trung bình: 5 phút
              </p>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-[#11141c] border border-[#1e2433] rounded-[14px] p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#cbd5e1]">
                Vấn đề cần hỗ trợ
              </label>
              <select
                value={contactTopic}
                onChange={(e) => setContactTopic(e.target.value)}
                className="w-full h-[44px] px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[14px] text-[#f4f7fb] outline-none focus:border-[#00d4ff]"
              >
                <option>Bảo hành đổi mới tài khoản 1-1</option>
                <option>Hỗ trợ nhận mã OTP / Household Netflix</option>
                <option>Mua số lượng lớn cho công ty / lớp học</option>
                <option>Yêu cầu thêm nền tảng mới</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#cbd5e1]">
                Mô tả chi tiết (kèm mã đơn hàng nếu có)
              </label>
              <textarea
                rows={4}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Nhập mã đơn hàng hoặc nội dung cần hỗ trợ..."
                className="w-full p-3.5 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[14px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              rightIcon={<Send className="size-4" />}
            >
              Gửi yêu cầu ngay
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
