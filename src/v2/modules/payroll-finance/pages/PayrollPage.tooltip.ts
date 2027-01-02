import type { LucideIcon } from "lucide-react";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";

/** Tooltip của chip: dòng đầu nói rõ số đang đếm cái gì, rồi từng số liệu. */
export const tabTooltip = (
  heading: string,
  metrics: (V2TabMetric & { icon: LucideIcon })[],
): V2TabTooltipRow[] => [
  { label: heading },
  ...metrics.map(({ tooltip: label, value, icon, tone }) => ({
    label,
    value: String(value),
    icon,
    tone,
  })),
];
