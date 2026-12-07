"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, ArrowRight } from "lucide-react";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const { registerUser } = useStore();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !fullName.trim() || !password) return;
    setError(null);
    setSubmitting(true);
    const res = await registerUser({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Đăng ký thất bại.");
      return;
    }
    router.push("/account?tab=vault");
  }

  return (
    <div className="min-h-[85vh] bg-[#06070a] flex items-center justify-center py-12 px-5">
      <div className="max-w-[520px] w-full bg-[#11141c] border border-[#1e2433] rounded-[18px] p-8 sm:p-10 space-y-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-[8px] bg-[#00d4ff] text-[#031018] flex items-center justify-center font-mono font-black text-[14px]">
            KT
          </div>
          <span className="text-[18px] font-bold text-[#f4f7fb]">
            KT <span className="text-[#00d4ff]">Store</span>
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-[#f4f7fb]">
            Tạo tài khoản KT
          </h1>
          <p className="text-[13px] text-[#8b97ae]">
            Nhập mã <span className="font-mono text-[#00d4ff]">NEWUSER</span> để giảm ngay 8% khi mua hoặc ghép slot tài khoản đầu tiên.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Họ và tên"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nguyễn Minh Khôi"
          />
          <Input
            label="Email nhận tài khoản"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="khoi@gmail.com"
          />
          <Input
            label="Mật khẩu"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự"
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
            {submitting ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
          </Button>
        </form>

        <p className="text-center text-[13px] text-[#8b97ae]">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="text-[#00d4ff] font-semibold hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
