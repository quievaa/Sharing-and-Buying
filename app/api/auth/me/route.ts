// TypeScript / Next.js 16 route handler — GET /api/auth/me
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { serializeUser } from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json(
    { user: user ? serializeUser(user) : null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
