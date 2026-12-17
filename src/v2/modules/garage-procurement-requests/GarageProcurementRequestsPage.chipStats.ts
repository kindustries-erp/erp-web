import {
  Ban,
  CheckCircle2,
  Clock,
  Coins,
  FileEdit,
  Lock,
  PackageCheck,
  PackageOpen,
  PackageX,
  Sigma,
  UserCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import type {
  V2TabMetric,
  V2TabTooltipRow,
  V2TabTooltipTone,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type {
  GarageProcurementOrderStats,
  GarageProcurementRequestStats,
} from "./api/garageProcurementStats";

type T = (key: string, fallback: string) => string;

export interface GarageProcurementChipStat {
  metrics: V2TabMetric[];
  tooltipRows: V2TabTooltipRow[];
}

type Spec = [
  key: string,
  fallback: string,
  icon: V2TabTooltipRow["icon"],
  tone: V2TabTooltipTone,
];

const STATUS: Spec[] = [
  ["DRAFT", "Nháp", FileEdit, "neutral"],
  ["PENDING_APPROVAL", "Chờ duyệt", Clock, "warning"],
  ["APPROVED", "Đã duyệt", CheckCircle2, "success"],
  ["REJECTED", "Từ chối", XCircle, "danger"],
  ["CANCELLED", "Đã hủy", Ban, "neutral"],
  ["CLOSED", "Đã đóng", Lock, "neutral"],
];
const ORDER_STATUS: Spec[] = [
  ...STATUS.slice(0, 4),
  ["ISSUED", "Đã phát hành", PackageOpen, "success"],
  ...STATUS.slice(4),
];
const PROGRESS: Spec[] = [
  ["NONE", "Chưa", PackageX, "neutral"],
  ["PARTIAL", "Một phần", PackageOpen, "warning"],
  ["FULL", "Đủ", PackageCheck, "success"],
];
const PAYMENT: Spec[] = [
  ["UNPAID", "Chưa thanh toán", Wallet, "neutral"],
  ["PARTIAL", "Một phần", Wallet, "warning"],
  ["PAID", "Đã thanh toán", Wallet, "success"],
];

const label = (t: T, key: string, fallback: string) =>
  t(`v2.garageProcurementRequests.chips.${key}`, fallback);

const rows = (
  t: T,
  group: string,
  specs: Spec[],
  counts: Record<string, number>,
): V2TabTooltipRow[] =>
  specs.map(([key, fallback, icon, tone]) => ({
    label: label(t, `${group}.${key}`, fallback),
    value: String(counts[key] ?? 0),
    icon,
    tone,
  }));

const money = (
  t: T,
  key: string,
  fallback: string,
  amount: number,
): V2TabTooltipRow => ({
  label: label(t, key, fallback),
  value: formatFullCurrency(amount),
  icon: Coins,
});

/** Chip đề nghị: tổng phiếu, số chờ duyệt; tooltip theo trạng thái và tiến độ đặt. */
export function buildRequestChipStat(
  stats: GarageProcurementRequestStats | undefined,
  t: T,
): GarageProcurementChipStat | undefined {
  if (!stats) return undefined;
  const status = rows(t, "status", STATUS, stats.byStatus);
  status.splice(2, 0, {
    label: label(t, "awaitingMe", "Trong đó chờ tôi duyệt"),
    value: String(stats.awaitingMyApproval),
    icon: UserCheck,
    tone: "orange",
  });
  return {
    metrics: [
      { value: String(stats.total), icon: Sigma },
      {
        value: String(stats.byStatus.PENDING_APPROVAL ?? 0),
        icon: Clock,
        tone: "warning",
      },
    ],
    tooltipRows: [
      { label: label(t, "byStatus", "Theo trạng thái") },
      ...status,
      { label: label(t, "ordering", "Tiến độ đặt hàng") },
      ...rows(t, "progress", PROGRESS, stats.byOrderingStatus),
      { label: label(t, "summary", "Tổng hợp") },
      money(t, "estimatedTotal", "Tổng dự kiến", stats.estimatedTotal),
    ],
  };
}

/** Chip đơn mua: tổng đơn, tổng giá trị; tooltip theo trạng thái, nhận hàng, thanh toán. */
export function buildOrderChipStat(
  stats: GarageProcurementOrderStats | undefined,
  t: T,
): GarageProcurementChipStat | undefined {
  if (!stats) return undefined;
  return {
    metrics: [
      { value: String(stats.total), icon: Sigma },
      {
        value: formatCompactCurrency(stats.totalAmount),
        fullValue: formatFullCurrency(stats.totalAmount),
        icon: Coins,
      },
    ],
    tooltipRows: [
      { label: label(t, "byStatus", "Theo trạng thái") },
      ...rows(t, "orderStatus", ORDER_STATUS, stats.byStatus),
      { label: label(t, "receiving", "Nhận hàng") },
      ...rows(t, "progress", PROGRESS, stats.byFulfillmentStatus),
      { label: label(t, "payment", "Thanh toán") },
      ...rows(t, "paymentStatus", PAYMENT, stats.byPaymentStatus),
      { label: label(t, "summary", "Tổng hợp") },
      money(t, "totalAmount", "Tổng giá trị", stats.totalAmount),
    ],
  };
}
