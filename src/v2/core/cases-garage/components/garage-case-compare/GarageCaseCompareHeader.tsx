import { ExternalLink } from "lucide-react";
import { V2Badge, V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import type { GarageCaseCompareSlot } from "./GarageCaseCompare.type";

export interface GarageCaseCompareHeaderProps {
  columns: Array<GarageCaseCompareSlot | undefined>;
  selectedCount: number;
  onOpenDetail?: (caseId: string) => void;
  compact?: boolean;
}

/** Hàng tiêu đề cố định 4 cột: Cột 1 Chỉ tiêu, Cột 2-4 thông tin đầu mỗi phiếu. */
export function GarageCaseCompareHeader({
  columns,
  selectedCount,
  onOpenDetail,
  compact = false,
}: GarageCaseCompareHeaderProps) {
  const { t } = useV2Translation();
  const gridColsClass = compact
    ? "grid-cols-[125px_repeat(3,minmax(0,1fr))]"
    : "grid-cols-[190px_repeat(3,minmax(0,1fr))]";

  return (
    <div
      className={`sticky top-0 z-20 grid ${gridColsClass} border-b border-border bg-surface`}
    >
      <div
        className={
          compact
            ? "flex flex-col justify-center gap-1 border-r border-border bg-surface p-2"
            : "sticky left-0 z-30 flex flex-col justify-center gap-1 border-r border-border bg-surface p-3"
        }
      >
        <V2Text variant="caption" className="font-semibold uppercase">
          {t("v2.garageCases.compare.criteria", "Chỉ tiêu")}
        </V2Text>
        <V2Badge variant={V2BadgeVariant.SECONDARY} size="xs" className="w-fit">
          {t("v2.garageCases.compare.casesCount", {
            count: Math.min(selectedCount, 3),
          })}
        </V2Badge>
      </div>

      {columns.map((slot, index) => {
        if (!slot) {
          return (
            <div
              key={`empty-head-${index}`}
              data-testid={`compare-empty-slot-${index}`}
              className="flex flex-col items-center justify-center border-r border-border/50 bg-muted/15 p-3 text-center last:border-r-0"
            >
              <V2Text variant="body-sm" className="font-semibold">
                {t(
                  "v2.garageCases.compare.emptySlotTitle",
                  "Chưa chọn phiếu thứ 3",
                )}
              </V2Text>
              <V2Text variant="caption" color="muted" className="mt-0.5">
                {t(
                  "v2.garageCases.compare.emptySlotHint",
                  "Chọn thêm 1 phiếu ở bảng danh sách để so sánh tối đa 3 phiếu.",
                )}
              </V2Text>
            </div>
          );
        }

        if (slot.loading) {
          return (
            <V2Stack
              key={`loading-head-${slot.caseId}`}
              data-testid={`compare-loading-slot-${index}`}
              className="gap-2 border-r border-border/50 p-3 last:border-r-0"
            >
              <V2Skeleton className="h-5 w-28" />
              <V2Skeleton className="h-4 w-20" />
            </V2Stack>
          );
        }

        if (slot.error || !slot.record) {
          return (
            <div
              key={`error-head-${slot.caseId}`}
              className="flex items-center border-r border-border/50 bg-destructive/5 p-3 last:border-r-0"
            >
              <V2Text
                variant="body-sm"
                className="font-medium text-destructive"
              >
                {slot.error ??
                  t(
                    "v2.garageCases.compare.loadFailed",
                    "Không tải được chi tiết phiếu dịch vụ",
                  )}
              </V2Text>
            </div>
          );
        }

        const r = slot.record;
        return (
          <div
            key={r.id}
            data-testid={`compare-case-column-${r.id}`}
            className={
              compact
                ? "flex min-w-0 flex-col justify-between gap-1.5 border-r border-border/50 p-2 last:border-r-0"
                : "flex min-w-0 flex-col justify-between gap-2 border-r border-border/50 p-3 last:border-r-0"
            }
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="min-w-0">
                <V2Text
                  as="div"
                  variant="body"
                  title={r.caseCode}
                  className="truncate font-mono text-xs sm:text-sm font-bold"
                >
                  {r.caseCode}
                </V2Text>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <GarageCaseStatusBadge status={r.statusName ?? r.status} />
                  <V2Badge variant={V2BadgeVariant.SECONDARY} size="xs">
                    {r.origin === "NATIVE"
                      ? t("v2.garageCases.compare.originNative", "Phiếu V2")
                      : t("v2.garageCases.compare.originKgara", "KGara")}
                  </V2Badge>
                  {r.classification && (
                    <V2Badge variant={V2BadgeVariant.OUTLINE} size="xs">
                      {r.classification}
                    </V2Badge>
                  )}
                </div>
              </div>
              {onOpenDetail && (
                <V2Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenDetail(r.id)}
                  className={
                    compact
                      ? "h-7 w-fit shrink-0 gap-1 px-2 text-[11px]"
                      : "h-11 sm:h-7 w-fit shrink-0 gap-1 px-2.5 text-xs"
                  }
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t("v2.garageCases.compare.openDetail", "Mở chi tiết")}
                </V2Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
