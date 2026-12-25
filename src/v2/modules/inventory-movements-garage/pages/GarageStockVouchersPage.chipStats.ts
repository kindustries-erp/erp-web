import { Ban, CheckCircle2, Coins, FileEdit, Sigma, Truck } from "lucide-react";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2StatsResponse } from "@/v2/shared/types";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";

type T = (key: string, fallback: string) => string;

export interface GarageVoucherChipStat {
  badgeCount?: number;
  metrics?: V2TabMetric[];
  tooltipRows?: V2TabTooltipRow[];
}

const STATUSES = [
  ["DRAFT", "Nháp", FileEdit, "neutral"],
  ["SENT", "Đang chuyển", Truck, "warning"],
  ["POSTED", "Đã ghi sổ", CheckCircle2, "success"],
  ["CANCELLED", "Đã hủy", Ban, "neutral"],
] as const;

/**
 * Số liệu chip tab chứng từ. `type` bỏ trống là tab Tất cả: có thêm nhóm theo trạng thái và
 * theo loại. Tiền không gồm phiếu đã hủy (API đã loại).
 */
export function buildGarageVoucherChipStat(
  stats: V2StatsResponse | undefined,
  t: T,
  type: string | undefined,
  types: readonly { code: string; label: string }[],
): GarageVoucherChipStat {
  if (!stats) return {};
  const label = (key: string, fallback: string) =>
    t(`v2.garageStockVouchers.stats.${key}`, fallback);
  const count = type ? (stats.groups.type?.[type] ?? 0) : (stats.total ?? 0);
  const amount = type
    ? (stats.groups.amountByType?.[type] ?? 0)
    : (stats.metrics.totalAmount ?? 0);
  const breakdown: V2TabTooltipRow[] = type
    ? [
        { label: label("summary", "Tổng hợp") },
        {
          label: label("count", "Số phiếu"),
          value: String(count),
          icon: Sigma,
        },
      ]
    : [
        { label: label("byStatus", "Theo trạng thái") },
        ...STATUSES.map(([key, fallback, icon, tone]) => ({
          label: label(`status.${key}`, fallback),
          value: String(stats.groups.status?.[key] ?? 0),
          icon,
          tone,
        })),
        { label: label("byType", "Theo loại") },
        ...types.map((item) => ({
          label: item.label,
          value: String(stats.groups.type?.[item.code] ?? 0),
        })),
      ];
  return {
    badgeCount: count,
    metrics: [
      {
        value: formatCompactCurrency(amount),
        fullValue: formatFullCurrency(amount),
        icon: Coins,
      },
    ],
    tooltipRows: [
      ...breakdown,
      { label: label("value", "Giá trị (không gồm phiếu hủy)") },
      {
        label: label("amount", "Tổng giá trị"),
        value: formatFullCurrency(amount),
        icon: Coins,
      },
    ],
  };
}
