"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Zap,
  PackageSearch,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AccountCategory, AccountPlanType } from "@/types/store";

const CATEGORIES: { id: "ALL" | AccountCategory; label: string }[] = [
  { id: "ALL", label: "Tất cả danh mục" },
  { id: "AI_TOOLS", label: "Công cụ AI" },
  { id: "ENTERTAINMENT", label: "Giải trí & Streaming" },
  { id: "DESIGN_WORK", label: "Thiết kế & Văn phòng" },
  { id: "DEV_CLOUD", label: "Lập trình & Cloud" },
  { id: "SECURITY_VPN", label: "Bảo mật & VPN" },
  { id: "EDUCATION", label: "Học tập & Ngoại ngữ" },
];

const PLAN_TYPES: { id: "ALL" | AccountPlanType; label: string }[] = [
  { id: "ALL", label: "Mọi hình thức" },
  { id: "UPGRADE_OWNER", label: "Add Family chính chủ" },
  { id: "PRIVATE_ACCOUNT", label: "Cấp Gmail riêng" },
  { id: "SHARED_SLOT", label: "Gói dùng chung (Share Slot)" },
];

const PRICE_RANGES = [
  { id: "", label: "Tất cả mức giá", min: 0, max: Infinity },
  { id: "0-100000", label: "Dưới 100.000₫", min: 0, max: 100000 },
  { id: "100000-300000", label: "100.000₫ - 300.000₫", min: 100000, max: 300000 },
  { id: "300000-1000000", label: "Trên 300.000₫", min: 300000, max: Infinity },
];

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const { products } = useStore();

  const [keyword, setKeyword] = React.useState(searchParams.get("q") || "");
  const [category, setCategory] = React.useState<string>(
    searchParams.get("category") || "ALL"
  );
  const [planType, setPlanType] = React.useState<string>(
    searchParams.get("plan") || "ALL"
  );
  const [priceRange, setPriceRange] = React.useState("");
  const [onlyFlashSale, setOnlyFlashSale] = React.useState(
    searchParams.get("sale") === "true"
  );
  const [onlyAuto30s, setOnlyAuto30s] = React.useState(false);
  const [sortBy, setSortBy] = React.useState("BESTSELLER");

  React.useEffect(() => {
    const q = searchParams.get("q");
    const cat = searchParams.get("category");
    const plan = searchParams.get("plan");
    const sale = searchParams.get("sale");
    if (q !== null) setKeyword(q);
    if (cat !== null) setCategory(cat);
    if (plan !== null) setPlanType(plan);
    if (sale !== null) setOnlyFlashSale(sale === "true");
  }, [searchParams]);

  function resetFilters() {
    setKeyword("");
    setCategory("ALL");
    setPlanType("ALL");
    setPriceRange("");
    setOnlyFlashSale(false);
    setOnlyAuto30s(false);
    setSortBy("BESTSELLER");
  }

  const filtered = React.useMemo(() => {
    const rangeObj =
      PRICE_RANGES.find((r) => r.id === priceRange) ?? PRICE_RANGES[0];
    const q = keyword.trim().toLowerCase();

    const result = products.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (planType !== "ALL") {
        const matchesPlan =
          p.accountType === planType ||
          p.variants.some((v) => v.planType === planType);
        if (!matchesPlan) return false;
      }
      if (onlyFlashSale && !p.isFlashSale) return false;
      if (onlyAuto30s && p.deliveryMode !== "AUTO_30S") return false;
      if (p.price < rangeObj.min || p.price > rangeObj.max) return false;
      if (q) {
        const haystack =
          `${p.name} ${p.provider} ${p.shortDesc} ${p.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...result];
    switch (sortBy) {
      case "PRICE_ASC":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "PRICE_DESC":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "RATING":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => b.soldCount - a.soldCount);
    }
    return sorted;
  }, [
    products,
    keyword,
    category,
    planType,
    priceRange,
    onlyFlashSale,
    onlyAuto30s,
    sortBy,
  ]);

  return (
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-10 px-5 lg:px-12">
      <div className="max-w-[1380px] mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#1e2433]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
                KHO TÀI KHOẢN BẢN QUYỀN
              </span>
              {onlyFlashSale && (
                <Badge variant="warning" size="sm">
                  <Zap className="size-3 fill-amber-400" /> FLASH SALE
                </Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Danh sách gói tài khoản công nghệ
            </h1>
            <p className="text-[14px] text-[#8b97ae]">
              Hiển thị{" "}
              <span className="font-mono font-bold text-[#00d4ff]">
                {filtered.length}
              </span>{" "}
              / {products.length} gói tài khoản sẵn sàng kích hoạt
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-[12px] text-[#8b97ae]">
              Sắp xếp:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 py-2 leading-normal rounded-[8px] bg-[#11141c] border border-[#232a3c] text-[13px] text-[#f4f7fb] outline-none focus:border-[#00d4ff]"
            >
              <option value="BESTSELLER">Bán chạy nhất</option>
              <option value="PRICE_ASC">Giá thấp đến cao</option>
              <option value="PRICE_DESC">Giá cao đến thấp</option>
              <option value="RATING">Đánh giá cao nhất</option>
            </select>
          </div>
        </div>

        {/* Two-column Catalog */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-6 lg:sticky lg:top-[100px]">
            <div className="flex items-center justify-between pb-3 border-b border-[#1e2433]">
              <div className="flex items-center gap-2 text-[14px] font-bold text-[#f4f7fb]">
                <SlidersHorizontal className="size-4 text-[#00d4ff]" />
                <span>Bộ lọc tài khoản</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[12px] text-[#8b97ae] hover:text-[#00d4ff] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                Đặt lại
              </button>
            </div>

            {/* Search */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#647087]">
                Tên dịch vụ / ứng dụng
              </label>
              <div className="relative">
                <Search className="size-4 text-[#647087] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Gemini Pro, 2TB..."
                  className="w-full h-10 pl-9 pr-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[13px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff]"
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#647087]">
                Danh mục
              </p>
              <div className="space-y-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`w-full text-left px-3 py-2 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                      category === c.id
                        ? "bg-[#00d4ff]/15 text-[#00d4ff] font-semibold border border-[#00d4ff]/30"
                        : "text-[#94a3b8] hover:bg-[#171b26] hover:text-[#f4f7fb]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Type */}
            <div className="space-y-2">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#647087]">
                Hình thức tài khoản
              </p>
              <div className="space-y-1.5">
                {PLAN_TYPES.map((pt) => (
                  <label
                    key={pt.id}
                    className="flex items-center gap-2.5 text-[13px] text-[#cbd5e1] cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="planType"
                      checked={planType === pt.id}
                      onChange={() => setPlanType(pt.id)}
                      className="accent-[#00d4ff]"
                    />
                    <span>{pt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#647087]">
                Khoảng giá
              </p>
              <div className="space-y-1.5">
                {PRICE_RANGES.map((r) => (
                  <label
                    key={r.id || "all"}
                    className="flex items-center gap-2.5 text-[13px] text-[#cbd5e1] cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="priceRange"
                      checked={priceRange === r.id}
                      onChange={() => setPriceRange(r.id)}
                      className="accent-[#00d4ff]"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Quick toggles */}
            <div className="space-y-2.5 pt-3 border-t border-[#1e2433]">
              <label className="flex items-center justify-between text-[13px] text-[#cbd5e1] cursor-pointer">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="size-3.5 text-amber-400" />
                  Đang Flash Sale
                </span>
                <input
                  type="checkbox"
                  checked={onlyFlashSale}
                  onChange={(e) => setOnlyFlashSale(e.target.checked)}
                  className="accent-[#00d4ff] size-4"
                />
              </label>
              <label className="flex items-center justify-between text-[13px] text-[#cbd5e1] cursor-pointer">
                <span>Giao tự động 30 giây</span>
                <input
                  type="checkbox"
                  checked={onlyAuto30s}
                  onChange={(e) => setOnlyAuto30s(e.target.checked)}
                  className="accent-[#00d4ff] size-4"
                />
              </label>
            </div>
          </aside>

          {/* Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-12 text-center space-y-4">
                <div className="size-14 rounded-full bg-[#0b0e14] border border-[#1e2433] mx-auto flex items-center justify-center text-[#647087]">
                  <PackageSearch className="size-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-[16px] font-bold text-[#f4f7fb]">
                    Không tìm thấy gói tài khoản phù hợp
                  </h3>
                  <p className="text-[13px] text-[#8b97ae]">
                    Thử bỏ bớt điều kiện lọc hoặc tìm kiếm với từ khóa khác.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Xóa bộ lọc
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#06070a] p-12 text-center text-[#8b97ae]">
          Đang tải kho tài khoản...
        </div>
      }
    >
      <ProductsCatalogContent />
    </React.Suspense>
  );
}
