import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  buildProductCreateInput,
  ensureSeeded,
  serializeProduct,
} from "@/lib/db-helpers";
import type { DigitalProduct } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await prisma.product.findMany({
      include: { variants: true, reviews: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products: rows.map(serializeProduct) });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json(
      { error: "Không thể lấy danh sách sản phẩm." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const body = (await request.json()) as Omit<
      DigitalProduct,
      "id" | "reviews" | "rating" | "reviewCount" | "soldCount"
    >;

    if (!body?.name?.trim()) {
      return NextResponse.json(
        { error: "Tên gói tài khoản không được để trống." },
        { status: 400 }
      );
    }

    const nowId = `acc-${Date.now()}`;
    const baseSlug = (body.slug || body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const uniqueSlug = `${baseSlug || "product"}-${Date.now().toString(36)}`;

    const variants = (body.variants ?? []).map((v, idx) => ({
      ...v,
      id: v.id || `var-${Date.now()}-${idx}`,
    }));

    const minPrice =
      variants.length > 0
        ? Math.min(...variants.map((v) => v.price))
        : Math.max(0, Number(body.price) || 0);

    const fullProduct: DigitalProduct = {
      ...body,
      id: nowId,
      slug: uniqueSlug,
      price: minPrice,
      stock: Math.max(0, Number(body.stock) || 0),
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
      reviews: [],
      variants,
    };

    const created = await prisma.product.create({
      data: buildProductCreateInput(fullProduct),
      include: { variants: true, reviews: true },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/products]", error);
    return NextResponse.json(
      { error: "Không thể tạo gói tài khoản mới." },
      { status: 500 }
    );
  }
}
