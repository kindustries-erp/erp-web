import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  V2SelectionSummaryMetric,
  V2SelectionSummaryProps,
} from "./V2SelectionSummary.type";

/** Định dạng một chỉ số theo variant: tiền có đơn vị đ, còn lại là số kèm đơn vị nếu có. */
export const formatSelectionMetric = (
  metric: V2SelectionSummaryMetric,
  locale?: string,
): string => {
  if (metric.variant === "amount") return formatAmount(metric.value, locale);
  const formatted = formatNumber(metric.value, locale);
  return metric.unit ? `${formatted} ${metric.unit}` : formatted;
};

/**
 * Chip "Đã chọn N · <chỉ số chính>" ở footer bảng; bấm mở popover liệt kê mọi chỉ số của dòng đã chọn.
 * Chỉ trình bày: số liệu do bảng tính sẵn qua `buildSelectedSummary`.
 */
export const V2SelectionSummary: React.FC<V2SelectionSummaryProps> = ({
  count,
  metrics,
  primaryKey,
  locale,
  className,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);

  if (count <= 0) return null;

  const primary =
    metrics.find((metric) => metric.key === primaryKey) ?? metrics[0];

  const content = (
    <div className="flex w-full flex-col gap-2.5">
      <div className="border-b border-border/50 pb-2 font-semibold text-foreground">
        {t("v2.table.selectionSummary.title", { count })}
      </div>
      {metrics.map((metric) => (
        <div
          key={metric.key}
          className="flex items-center justify-between gap-4"
        >
          <span className="min-w-0 truncate text-muted-fg">{metric.label}</span>
          <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-foreground/80">
            {formatSelectionMetric(metric, locale)}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("inline-flex min-w-0 items-center", className)}>
      <V2Popover
        open={open}
        onOpenChange={setOpen}
        side="top"
        align="end"
        hideCloseButton
        className="w-[320px] max-w-[calc(100vw-32px)]"
        content={content}
        trigger={
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            aria-label={t("v2.table.selectionSummary.open")}
            className="h-auto min-w-0 items-center gap-2 px-2 py-1 text-xs"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className="font-semibold text-primary">
              {t("v2.table.selectionSummary.selectedLabel", { count })}
            </span>
            {primary && (
              <span className="border-b border-dashed border-current/40 font-mono tabular-nums">
                {primary.label}: {formatSelectionMetric(primary, locale)}
              </span>
            )}
          </V2Button>
        }
      />
    </div>
  );
};
V2SelectionSummary.displayName = "V2SelectionSummary";
