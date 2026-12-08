"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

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
    <div className={styles.authShell}>
      <div className={styles.loginCard}>
        {/* Left Obsidian Tech Panel */}
        <div className={cn(styles.brandPanel, "bg-tech-grid")}>
          <div className={cn(styles.panelGlow, "bg-tech-glow")} />

          <div className={styles.brandHeader}>
            <div className={styles.brandBadge}>KT</div>
            <span className={styles.brandTitle}>
              KT <span className={styles.brandAccent}>Store</span>
            </span>
          </div>

          <div className={styles.brandBody}>
            <span className={styles.vaultEyebrow}>
              <ShieldCheck className={styles.iconSm} />
              SHARING & BUYING DIGITAL VAULT
            </span>
            <h2 className={styles.vaultHeading}>
              Quản lý toàn bộ tài khoản bản quyền & hạn bảo hành tại một nơi.
            </h2>
            <p className={styles.vaultDesc}>
              Nhận tài khoản tự động 30 giây, sao chép email/mật khẩu 1 chạm, theo dõi ngày hết hạn và báo lỗi bảo hành 1 đổi 1 tức thì.
            </p>
            <div className={styles.promoHighlight}>
              <Zap className={styles.iconSm} />
              <span>Tặng mã KTSHARE10 giảm 10% cho mọi thành viên</span>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Đăng nhập</h1>
            <p className={styles.formSubtitle}>
              Truy cập Kho Tài Khoản và quản lý các gói dịch vụ của bạn.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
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
                  className={styles.togglePasswordButton}
                >
                  {showPassword ? (
                    <EyeOff className={styles.iconSm} />
                  ) : (
                    <Eye className={styles.iconSm} />
                  )}
                </button>
              }
            />

            {error && <div className={styles.errorBanner}>{error}</div>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className={styles.submitButton}
              rightIcon={<ArrowRight className={styles.iconSm} />}
            >
              {submitting ? "Đang xác thực..." : "Đăng nhập vào KT"}
            </Button>
          </form>

          <p className={styles.switchPrompt}>
            Chưa có tài khoản?{" "}
            <Link href="/register" className={styles.switchLink}>
              Đăng ký thành viên mới
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
