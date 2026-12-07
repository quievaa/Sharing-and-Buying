import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/store-context";
import { StoreNavbar } from "@/components/store/store-navbar";
import { StoreFooter } from "@/components/store/store-footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { ToastViewport } from "@/components/store/toast-viewport";
import { FloatingSupportChat } from "@/components/store/floating-support-chat";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KT — Mua Bán & Chia Sẻ Tài Khoản Công Nghệ",
    template: "%s | KT",
  },
  description:
    "KT — Nền tảng mua bán và chia sẻ tài khoản công nghệ bản quyền (Gemini Pro + 2TB Google One). Nâng cấp chính chủ không cần mật khẩu, bảo hành minh bạch.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#06070a] text-[#f4f7fb] font-sans antialiased selection:bg-[#00d4ff]/25 selection:text-[#00d4ff]">
        <StoreProvider>
          <StoreNavbar />
          <main className="flex-1 min-w-0 w-full">{children}</main>
          <StoreFooter />
          <CartDrawer />
          <FloatingSupportChat />
          <ToastViewport />
        </StoreProvider>
      </body>
    </html>
  );
}
