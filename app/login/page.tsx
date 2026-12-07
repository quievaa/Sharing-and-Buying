"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, ArrowRight, Eye, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { loginUser } = useStore();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setError(null);
    setSubmitting(true);
    const res = await loginUser(email.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Đăng nhập thất bại.");
      return;
    }
    router.push("/account?tab=vault");
  }

  return (
    <div className="min-h-[85vh] bg-[#06070a] flex items-center justify-center py-12 px-5">
      <div className="max-w-[1000px] w-full grid grid-cols-1 lg:grid-cols-12 bg-[#11141c] border border-[#1e2433] rounded-[18px] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        {/* Left Obsidian Tech Panel */}
        <div className="lg:col-span-6 relative hidden lg:flex flex-col justify-between p-10 bg-[#090b10] bg-tech-grid overflow-hidden border-r border-[#1e2433]">
          <div className="absolute inset-0 bg-tech-glow pointer-events-none" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="size-9 rounded-[8px] bg-[#00d4ff] text-[#031018] flex items-center justify-center font-mono font-black text-[14px]">
              KT
            </div>
            <span className="text-[18px] font-bold text-[#f4f7fb]">
              KT <span className="text-[#00d4ff]">Store</span>
            </span>
          </div>

          <div className="relative z-10 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#00d4ff] uppercase tracking-widest">
              <ShieldCheck className="size-4" />
              SHARING & BUYING DIGITAL VAULT
            </span>
            <h2 className="text-2xl font-bold text-[#f4f7fb] leading-snug">
              Quản lý toàn bộ tài khoản bản quyền & hạn bảo hành tại một nơi.
            </h2>
            <p className="text-[13px] text-[#94a3b8] leading-relaxed">
              Nhận tài khoản tự động 30 giây, sao chép email/mật khẩu 1 chạm, theo dõi ngày hết hạn và báo lỗi bảo hành 1 đổi 1 tức thì.
            </p>
            <div className="flex items-center gap-2 text-[12px] font-mono text-emerald-400">
              <Zap className="size-4" />
              <span>Tặng mã KTSHARE10 giảm 10% cho mọi thành viên</span>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#f4f7fb]">Đăng nhập</h1>
            <p className="text-[13px] text-[#8b97ae]">
              Truy cập Kho Tài Khoản và quản lý các gói dịch vụ của bạn.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
            />
            <Input
              label="Mật khẩu"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="text-[#8b97ae] hover:text-[#f4f7fb] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              }
            />

            {error && (
              <div className="p-3 rounded-[8px] bg-rose-500/12 border border-rose-500/30 text-[12px] text-rose-300">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
              rightIcon={<ArrowRight className="size-4" />}
            >
              {submitting ? "Đang xác thực..." : "Đăng nhập vào KT"}
            </Button>
          </form>

          <p className="text-center text-[13px] text-[#8b97ae]">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="text-[#00d4ff] font-semibold hover:underline"
            >
              Đăng ký thành viên mới
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
