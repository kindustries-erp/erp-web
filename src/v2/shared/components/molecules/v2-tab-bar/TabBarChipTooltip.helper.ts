import { numberFormatter } from "./TabBarChip.constants";
import type { V2TabItemData, V2TabMetric } from "./V2TabBar.type";

/** Chuỗi hiển thị của một metric trong tooltip; không có giá trị dạng chữ thì bỏ qua. */
function metricTooltipLine(metric: V2TabMetric): string | null {
  const raw =
    metric.fullValue ??
    (typeof metric.value === "string" || typeof metric.value === "number"
      ? String(metric.value)
      : null);
  if (raw === null) return null;
  const name = metric.tooltip ?? metric.label;
  return name ? `${name}: ${raw}` : raw;
}

/**
 * Các dòng tooltip của chip: dòng đầu là tên tab kèm số phiếu, các dòng sau là từng metric đầy đủ.
 * Chip không có số liệu (không badge, không metric) trả về mảng rỗng và không gắn tooltip.
 */
export function buildChipTooltipLines(tab: V2TabItemData): string[] {
  const metricLines = (tab.metrics ?? [])
    .map(metricTooltipLine)
    .filter((line): line is string => line !== null);
  const hasBadge = tab.badgeCount !== undefined;
  if (!hasBadge && metricLines.length === 0) return [];

  const lines: string[] = [];
  if (typeof tab.label === "string" && tab.label.length > 0) {
    lines.push(
      hasBadge
        ? `${tab.label} (${numberFormatter.format(tab.badgeCount ?? 0)}${tab.badgeCountSuffix ? ` ${tab.badgeCountSuffix}` : ""})`
        : tab.label,
    );
  }
  return [...lines, ...metricLines];
}
