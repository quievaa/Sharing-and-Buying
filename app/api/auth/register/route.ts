// TypeScript / Next.js 16 route handler — POST /api/auth/register (role from ADMIN_EMAIL only)
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { serializeUser } from "@/lib/db-helpers";
import { isConfiguredAdminEmail, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      telegramHandle?: string;
    };

    const fullName = body.fullName?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!fullName || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ họ tên và email hợp lệ." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu cần tối thiểu 6 ký tự." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký. Vui lòng đăng nhập." },
        { status: 409 }
      );
    }

    // Only emails listed in ADMIN_EMAIL receive ADMIN; everyone else is always CUSTOMER.
    const role = isConfiguredAdminEmail(email) ? "ADMIN" : "CUSTOMER";
    const memberTier = role === "ADMIN" ? "ADMIN" : "VIP";

    const initials = fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase())
      .join("");

    const passwordHash = await bcrypt.hash(password, 10);
    const defaultTg =
      body.telegramHandle?.trim() || `@${email.split("@")[0] || "member_kt"}`;

    const created = await prisma.user.create({
      data: {
        id: `usr-${Date.now()}-${randomUUID().slice(0, 8)}`,
        fullName,
        email,
        passwordHash,
        telegramHandle: defaultTg,
        role,
        avatarInitials: initials || "KT",
        memberTier,
        walletBalance: 0,
      },
    });

    const response = NextResponse.json(
      { user: serializeUser(created) },
      { status: 201 }
    );
    setSessionCookie(response, created);
    return response;
  } catch (error) {
    console.error("[POST /api/auth/register]", error);
    return NextResponse.json(
      { error: "Không thể đăng ký tài khoản." },
      { status: 500 }
    );
  }
}
