import { isValidElement } from "react";
import type { LucideIcon } from "lucide-react";
import { numberFormatter } from "./TabBarChip.constants";
import type {
  V2TabItemData,
  V2TabMetric,
  V2TabTooltipRow,
} from "./V2TabBar.type";

export interface ChipTooltip {
  title: string | null;
  rows: V2TabTooltipRow[];
}

/** Dòng tooltip của một metric; không có giá trị dạng chữ thì bỏ qua. */
function metricRow(metric: V2TabMetric): V2TabTooltipRow | null {
  const value =
    metric.fullValue ??
    (typeof metric.value === "string" || typeof metric.value === "number"
      ? String(metric.value)
      : null);
  if (value === null) return null;
  const icon = isValidElement(metric.icon)
    ? undefined
    : (metric.icon as LucideIcon | undefined);
  return {
    label: metric.tooltip ?? metric.label,
    value,
    icon,
    tone: metric.tone,
  };
}

/**
 * Tooltip của chip: tiêu đề là tên tab kèm số phiếu; các dòng lấy từ `tooltipRows`,
 * thiếu thì lấy từ `metrics`, hoặc fallback sang `subValue` nếu có.
 * Tab không có số liệu trả về `null` và không gắn tooltip.
 */
export function buildChipTooltip(tab: V2TabItemData): ChipTooltip | null {
  let rows = tab.tooltipRows?.length
    ? tab.tooltipRows
    : (tab.metrics ?? [])
        .map(metricRow)
        .filter((row): row is V2TabTooltipRow => row !== null);

  if (
    rows.length === 0 &&
    (typeof tab.subValue === "string" || typeof tab.subValue === "number")
  ) {
    rows = [
      {
        label: tab.subLabel,
        value: String(tab.subValue),
      },
    ];
  }

  const hasBadge = tab.badgeCount !== undefined;
  if (!hasBadge && rows.length === 0) return null;

  let title: string | null = null;
  if (typeof tab.label === "string" && tab.label.length > 0) {
    const suffix = tab.badgeCountSuffix ? ` ${tab.badgeCountSuffix}` : "";
    title = hasBadge
      ? `${tab.label} (${numberFormatter.format(tab.badgeCount ?? 0)}${suffix})`
      : tab.label;
  }
  return { title, rows };
}
