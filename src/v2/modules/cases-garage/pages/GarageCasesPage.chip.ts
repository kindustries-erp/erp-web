import type { LucideIcon } from "lucide-react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";

export type Translate = (key: string, fallback: string) => string;

export const numberFormatter = new Intl.NumberFormat("vi-VN");

/** Tooltip có tiêu đề nhóm: một dòng nhãn, rồi mỗi số liệu thành một dòng với giá trị đầy đủ. */
export function groupedTooltip(
  heading: string,
  metrics: V2TabMetric[],
): V2TabTooltipRow[] {
  return [
    { label: heading },
    ...metrics.map((metric) => ({
      label: metric.tooltip ?? "",
      value: metric.fullValue ?? String(metric.value),
      // Mọi metric tab Cases dùng icon Lucide, nên ép kiểu về dạng icon của dòng tooltip.
      icon: metric.icon as LucideIcon | undefined,
      tone: metric.tone,
    })),
  ];
}

/** Gắn số liệu vào chip; `heading` nói rõ số trên chip đang đếm gì. Giữ số của tab đã có sẵn nếu tab đó tự cung cấp. */
export function withChipStats<T extends V2ModuleTab<GarageCaseListItem>>(
  tab: T,
  badge: { count: number; suffix: string } | undefined,
  metrics: V2TabMetric[] | undefined,
  heading: string,
): T {
  if (!badge) return tab;
  const resolved = tab.metrics ?? metrics;
  return {
    ...tab,
    badgeCount: tab.badgeCount ?? badge.count,
    badgeCountSuffix: tab.badgeCountSuffix ?? badge.suffix,
    metrics: resolved,
    tooltipRows: tab.tooltipRows ?? groupedTooltip(heading, resolved ?? []),
  };
}
