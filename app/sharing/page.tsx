"use client";

import * as React from "react";
import {
  Users,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";

export default function SharingPoolsPage() {
  const { sharingPools, joinSharingPool } = useStore();
  const [filterCat, setFilterCat] = React.useState("ALL");

  const visiblePools =
    filterCat === "ALL"
      ? sharingPools
      : sharingPools.filter((p) => p.category === filterCat);

  return (
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-10 px-5 lg:px-12">
      <div className="max-w-[1360px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#1e2433]">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold tracking-widest text-[#00d4ff] uppercase">
              <Users className="size-4" />
              SHARING & BUYING POOLS
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Nhóm Mua Chung (Share Slot) đang mở
            </h1>
            <p className="text-[14px] text-[#8b97ae] max-w-2xl">
              Chia sẻ chi phí các gói Family & Premium chính hãng cùng cộng đồng KT. Không cần chờ đủ người — giữ slot là kích hoạt sử dụng ngay lập tức.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: "ALL", label: "Tất cả nhóm" },
              { id: "AI_TOOLS", label: "Công cụ AI" },
              { id: "DEV_CLOUD", label: "Cloud & Dev" },
              { id: "DESIGN_WORK", label: "Thiết kế" },
              { id: "ENTERTAINMENT", label: "Giải trí" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterCat(t.id)}
                className={`px-3.5 py-2 rounded-[8px] text-[12px] font-semibold cursor-pointer transition-colors ${
                  filterCat === t.id
                    ? "bg-[#00d4ff] text-[#031018]"
                    : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pools Grid */}
        {visiblePools.length === 0 ? (
          <div className="p-12 rounded-[16px] bg-[#11141c] border border-[#1e2433] text-center space-y-3">
            <Users className="size-8 text-[#00d4ff] mx-auto" />
            <h2 className="text-lg font-bold text-[#f4f7fb]">
              Hiện chưa có nhóm mua chung nào đang mở
            </h2>
            <p className="text-[13px] text-[#8b97ae] max-w-md mx-auto">
              Chủ shop chưa tạo nhóm Share Slot mới. Khi có nhóm mới mở bán, danh sách slot sẽ hiển thị ngay tại đây.
            </p>
            <a href="/admin">
              <Button variant="secondary" size="sm">
                Tạo nhóm mua chung trong Quản trị
              </Button>
            </a>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePools.map((pool) => {
            const slotsLeft = Math.max(0, pool.totalSlots - pool.filledSlots);
            const savePercent = Math.round(
              ((pool.retailPrice - pool.pricePerSlot) / pool.retailPrice) * 100
            );

            return (
              <div
                key={pool.id}
                className="bg-[#11141c] border border-[#1e2433] hover:border-[#00d4ff]/45 rounded-[16px] overflow-hidden flex flex-col justify-between transition-all"
              >
                <div>
                  {/* Card Top */}
                  <div className="p-5 border-b border-[#1e2433] flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ServiceArtwork
                        brandCode={pool.brandCode}
                        provider="POOL"
                        accentHex={pool.accentHex}
                        category={pool.category}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-bold text-[#f4f7fb] truncate">
                          {pool.serviceName}
                        </h2>
                        <p className="text-[12px] font-mono text-[#8b97ae] truncate">
                          {pool.planName}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={slotsLeft > 0 ? "success" : "error"}
                      size="sm"
                    >
                      {slotsLeft > 0 ? `Còn ${slotsLeft} chỗ` : "Đã đầy"}
                    </Badge>
                  </div>

                  {/* Slot Progress */}
                  <div className="p-5 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[#8b97ae] inline-flex items-center gap-1.5">
                          <ShieldCheck className="size-3.5 text-emerald-400" />
                          Bảo trợ bởi {pool.hostName}
                        </span>
                        <span className="font-mono font-bold text-[#00d4ff]">
                          {pool.filledSlots}/{pool.totalSlots} slot
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        {Array.from({ length: pool.totalSlots }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 flex-1 rounded-full ${
                              i < pool.filledSlots
                                ? "bg-[#00d4ff]"
                                : "bg-[#1e2433] border border-dashed border-[#00d4ff]/40"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <ul className="space-y-2 text-[12px] text-[#cbd5e1]">
                      {pool.rules.map((r) => (
                        <li key={r} className="flex items-start gap-2">
                          <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#8b97ae] pt-1">
                      <Clock className="size-3.5 text-[#00d4ff]" />
                      <span>{pool.renewalDate}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Price & Join */}
                <div className="p-5 bg-[#0b0e14] border-t border-[#1e2433] flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-[#647087] line-through">
                        {formatCurrency(pool.retailPrice)}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-400">
                        -{savePercent}%
                      </span>
                    </div>
                    <p className="text-[18px] font-mono font-bold text-[#00d4ff]">
                      {formatCurrency(pool.pricePerSlot)}
                      <span className="text-[11px] font-normal text-[#8b97ae]">
                        {" "}
                        / {pool.durationLabel}
                      </span>
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    disabled={slotsLeft <= 0}
                    onClick={() => joinSharingPool(pool.id)}
                    rightIcon={<ArrowRight className="size-3.5" />}
                  >
                    Tham gia slot
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Info Banner */}
        <div className="p-6 rounded-[14px] bg-[#11141c] border border-[#00d4ff]/25 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-[10px] bg-[#00d4ff]/12 border border-[#00d4ff]/30 text-[#00d4ff] flex items-center justify-center shrink-0">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-[#f4f7fb]">
                Cần ghép nhóm riêng cho công ty / lớp học từ 5 người?
              </h3>
              <p className="text-[13px] text-[#8b97ae]">
                KT tạo riêng Family/Team Workspace với giá ưu đãi sỉ thêm 15% và xuất hóa đơn đầy đủ.
              </p>
            </div>
          </div>
          <a href="/support#contact">
            <Button variant="secondary" size="sm">
              Liên hệ tạo nhóm riêng
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
