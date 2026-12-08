"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import styles from "./page.module.css";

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
    <div className={styles.authShell}>
      <div className={styles.registerCard}>
        <div className={styles.brandHeader}>
          <div className={styles.brandBadge}>KT</div>
          <span className={styles.brandTitle}>
            KT <span className={styles.brandAccent}>Store</span>
          </span>
        </div>

        <div className={styles.formHeader}>
          <h1 className={styles.formTitle}>Tạo tài khoản KT</h1>
          <p className={styles.formSubtitle}>
            Nhập mã <span className={styles.promoCode}>NEWUSER</span> để giảm ngay 8% khi mua hoặc ghép slot tài khoản đầu tiên.
          </p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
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
          {error && <div className={styles.errorBanner}>{error}</div>}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className={styles.submitButton}
            rightIcon={<ArrowRight className={styles.iconSm} />}
          >
            {submitting ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
          </Button>
        </form>

        <p className={styles.switchPrompt}>
          Đã có tài khoản?{" "}
          <Link href="/login" className={styles.switchLink}>
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
