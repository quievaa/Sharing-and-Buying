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
import { cn } from "@/lib/utils";
import type { AccountCategory, AccountPlanType } from "@/types/store";
import styles from "./page.module.css";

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
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <div className={styles.eyebrowRow}>
              <span className={styles.eyebrow}>KHO TÀI KHOẢN BẢN QUYỀN</span>
              {onlyFlashSale && (
                <Badge variant="warning" size="sm">
                  <Zap className={styles.flashIcon} /> FLASH SALE
                </Badge>
              )}
            </div>
            <h1 className={styles.title}>
              Danh sách gói tài khoản công nghệ
            </h1>
            <p className={styles.subtitle}>
              Hiển thị{" "}
              <span className={styles.countHighlight}>{filtered.length}</span> /{" "}
              {products.length} gói tài khoản sẵn sàng kích hoạt
            </p>
          </div>

          <div className={styles.sortControl}>
            <label htmlFor="sort-select" className={styles.sortLabel}>
              Sắp xếp:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.sortSelect}
            >
              <option value="BESTSELLER">Bán chạy nhất</option>
              <option value="PRICE_ASC">Giá thấp đến cao</option>
              <option value="PRICE_DESC">Giá cao đến thấp</option>
              <option value="RATING">Đánh giá cao nhất</option>
            </select>
          </div>
        </div>

        {/* Two-column Catalog */}
        <div className={styles.catalogGrid}>
          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
              <div className={styles.sidebarTitle}>
                <SlidersHorizontal className={styles.sidebarIcon} />
                <span>Bộ lọc tài khoản</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className={styles.resetButton}
              >
                <RotateCcw className={styles.resetIcon} />
                Đặt lại
              </button>
            </div>

            {/* Search */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                Tên dịch vụ / ứng dụng
              </label>
              <div className={styles.searchWrapper}>
                <Search className={styles.searchIcon} />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Gemini Pro, 2TB..."
                  className={styles.searchInput}
                />
              </div>
            </div>

            {/* Category */}
            <div className={styles.filterGroup}>
              <p className={styles.filterLabel}>Danh mục</p>
              <div className={styles.categoryList}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={cn(
                      styles.categoryButton,
                      category === c.id && styles.categoryButtonActive
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Type */}
            <div className={styles.filterGroup}>
              <p className={styles.filterLabel}>Hình thức tài khoản</p>
              <div className={styles.radioList}>
                {PLAN_TYPES.map((pt) => (
                  <label key={pt.id} className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="planType"
                      checked={planType === pt.id}
                      onChange={() => setPlanType(pt.id)}
                      className={styles.radioInput}
                    />
                    <span>{pt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className={styles.filterGroup}>
              <p className={styles.filterLabel}>Khoảng giá</p>
              <div className={styles.radioList}>
                {PRICE_RANGES.map((r) => (
                  <label key={r.id || "all"} className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="priceRange"
                      checked={priceRange === r.id}
                      onChange={() => setPriceRange(r.id)}
                      className={styles.radioInput}
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Quick toggles */}
            <div className={styles.toggleSection}>
              <label className={styles.toggleLabel}>
                <span className={styles.toggleText}>
                  <Zap className={styles.toggleFlashIcon} />
                  Đang Flash Sale
                </span>
                <input
                  type="checkbox"
                  checked={onlyFlashSale}
                  onChange={(e) => setOnlyFlashSale(e.target.checked)}
                  className={styles.toggleCheckbox}
                />
              </label>
              <label className={styles.toggleLabel}>
                <span>Giao tự động 30 giây</span>
                <input
                  type="checkbox"
                  checked={onlyAuto30s}
                  onChange={(e) => setOnlyAuto30s(e.target.checked)}
                  className={styles.toggleCheckbox}
                />
              </label>
            </div>
          </aside>

          {/* Grid */}
          <div className={styles.resultsColumn}>
            {filtered.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIconBox}>
                  <PackageSearch className={styles.emptyIcon} />
                </div>
                <div className={styles.emptyCopy}>
                  <h3 className={styles.emptyTitle}>
                    Không tìm thấy gói tài khoản phù hợp
                  </h3>
                  <p className={styles.emptySubtitle}>
                    Thử bỏ bớt điều kiện lọc hoặc tìm kiếm với từ khóa khác.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Xóa bộ lọc
                </Button>
              </div>
            ) : (
              <div className={styles.productGrid}>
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
        <div className={styles.loadingFallback}>
          Đang tải kho tài khoản...
        </div>
      }
    >
      <ProductsCatalogContent />
    </React.Suspense>
  );
}
