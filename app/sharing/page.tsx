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
import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ServiceArtwork } from "@/components/store/service-artwork";
import styles from "./page.module.css";

export default function SharingPoolsPage() {
  const { sharingPools, joinSharingPool } = useStore();
  const [filterCat, setFilterCat] = React.useState("ALL");

  const visiblePools =
    filterCat === "ALL"
      ? sharingPools
      : sharingPools.filter((p) => p.category === filterCat);

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.pageContainer}>
        <div className={styles.pageHeader}>
          <div className={styles.headerIntro}>
            <span className={styles.eyebrow}>
              <Users className={styles.eyebrowIcon} />
              SHARING & BUYING POOLS
            </span>
            <h1 className={styles.pageTitle}>
              Nhóm Mua Chung (Share Slot) đang mở
            </h1>
            <p className={styles.pageSubtitle}>
              Chia sẻ chi phí các gói Family & Premium chính hãng cùng cộng đồng KT. Không cần chờ đủ người — giữ slot là kích hoạt sử dụng ngay lập tức.
            </p>
          </div>

          <div className={styles.filterGroup}>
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
                className={cn(
                  styles.filterButton,
                  filterCat === t.id && styles.filterButtonActive
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {visiblePools.length === 0 ? (
          <div className={styles.emptyStateCard}>
            <Users className={styles.emptyIcon} />
            <h2 className={styles.emptyTitle}>
              Hiện chưa có nhóm mua chung nào đang mở
            </h2>
            <p className={styles.emptyDescription}>
              Chủ shop chưa tạo nhóm Share Slot mới. Khi có nhóm mới mở bán, danh sách slot sẽ hiển thị ngay tại đây.
            </p>
            <a href="/admin">
              <Button variant="secondary" size="sm">
                Tạo nhóm mua chung trong Quản trị
              </Button>
            </a>
          </div>
        ) : (
          <div className={styles.poolsGrid}>
            {visiblePools.map((pool) => {
              const slotsLeft = Math.max(0, pool.totalSlots - pool.filledSlots);
              const savePercent = Math.round(
                ((pool.retailPrice - pool.pricePerSlot) / pool.retailPrice) * 100
              );

              return (
                <div key={pool.id} className={styles.poolCard}>
                  <div>
                    <div className={styles.poolCardHeader}>
                      <div className={styles.poolIdentity}>
                        <ServiceArtwork
                          brandCode={pool.brandCode}
                          provider="POOL"
                          accentHex={pool.accentHex}
                          category={pool.category}
                          size="sm"
                        />
                        <div className={styles.poolTitleWrap}>
                          <h2 className={styles.poolServiceName}>
                            {pool.serviceName}
                          </h2>
                          <p className={styles.poolPlanName}>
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

                    <div className={styles.poolCardBody}>
                      <div className={styles.slotProgressBlock}>
                        <div className={styles.slotProgressMeta}>
                          <span className={styles.hostLabel}>
                            <ShieldCheck className={styles.hostShieldIcon} />
                            Bảo trợ bởi {pool.hostName}
                          </span>
                          <span className={styles.slotCount}>
                            {pool.filledSlots}/{pool.totalSlots} slot
                          </span>
                        </div>
                        <div className={styles.slotBarTrack}>
                          {Array.from({ length: pool.totalSlots }).map((_, i) => (
                            <div
                              key={i}
                              className={cn(
                                styles.slotSegment,
                                i < pool.filledSlots
                                  ? styles.slotSegmentFilled
                                  : styles.slotSegmentOpen
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      <ul className={styles.rulesList}>
                        {pool.rules.map((r) => (
                          <li key={r} className={styles.ruleItem}>
                            <CheckCircle2 className={styles.ruleCheckIcon} />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>

                      <div className={styles.renewalMeta}>
                        <Clock className={styles.renewalClockIcon} />
                        <span>{pool.renewalDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.poolCardFooter}>
                    <div>
                      <div className={styles.retailPriceRow}>
                        <span className={styles.retailPrice}>
                          {formatCurrency(pool.retailPrice)}
                        </span>
                        <span className={styles.savingsBadge}>
                          -{savePercent}%
                        </span>
                      </div>
                      <p className={styles.slotPrice}>
                        {formatCurrency(pool.pricePerSlot)}
                        <span className={styles.slotDuration}>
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
                      rightIcon={<ArrowRight className={styles.joinArrowIcon} />}
                    >
                      Tham gia slot
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className={styles.infoBanner}>
          <div className={styles.bannerLead}>
            <div className={styles.bannerIconBadge}>
              <Sparkles className={styles.bannerSparklesIcon} />
            </div>
            <div>
              <h3 className={styles.bannerTitle}>
                Cần ghép nhóm riêng cho công ty / lớp học từ 5 người?
              </h3>
              <p className={styles.bannerDescription}>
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
