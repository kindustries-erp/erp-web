import {
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarDays,
  Clock,
  Receipt,
  Scale,
  type LucideIcon,
} from "lucide-react";
import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";
import type {
  V2TabMetric,
  V2TabTooltipRow,
  V2TabTooltipTone,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCashflowDashboard } from "../../api";
import { GarageCashflowTab } from "./garageCashflowList.config";
import {
  formatPeriod,
  formatShortPeriod,
} from "./overview/garageCashflowPeriod.helper";

export interface GarageCashflowChipStat {
  badgeCount?: number;
  badgeCountSuffix?: string;
  metrics?: V2TabMetric[];
  tooltipRows?: V2TabTooltipRow[];
}

export type GarageCashflowChipStats = Partial<
  Record<GarageCashflowTab, GarageCashflowChipStat>
>;

type Translate = (key: string, fallback: string) => string;

/**
 * Số liệu chip của trang thu chi, lấy từ `GET dashboard` (phiếu đã hủy không tính).
 * Chip Tổng quan hiện đã thu, đã chi; chip Phiếu thu chi hiện số phiếu, dự thu, dự chi.
 * Tooltip của cả hai có đủ kỳ, đã thu/chi và dự thu/chi; Phiếu thu chi thêm nhóm tuần hiện tại.
 */
export function buildGarageCashflowChipStats(
  dashboard: GarageCashflowDashboard | undefined,
  t: Translate,
  period?: V2DateRangeValue,
  week?: { range: V2DateRangeValue; dashboard: GarageCashflowDashboard },
): GarageCashflowChipStats {
  if (!dashboard) return {};
  const row = (
    key: string,
    fallback: string,
    amount: number,
    icon: LucideIcon,
    tone: V2TabTooltipTone,
  ) => ({
    label: t(`v2.garageCashflow.tabs.stats.${key}`, fallback),
    value: formatFullCurrency(amount),
    icon,
    tone,
  });
  // Tiêu đề nhóm: dòng chỉ có nhãn, tooltip render thành tiêu đề đậm có đường kẻ phía trên.
  const heading = (key: "periodGroup" | "expectedGroup", fallback: string) => ({
    label: t(`v2.garageCashflow.tabs.stats.${key}`, fallback),
  });
  // Thanh so sánh: đã thu/chi và dự thu/chi cùng một thang, mốc là số lớn nhất của khoảng đó.
  const flows = (data: GarageCashflowDashboard) => {
    const items: Parameters<typeof row>[] = [
      ["receiptPaid", "Đã thu", data.receiptPaid, ArrowDownCircle, "success"],
      ["paymentPaid", "Đã chi", data.paymentPaid, ArrowUpCircle, "warning"],
      [
        "receiptExpected",
        "Dự thu (gồm chờ duyệt)",
        data.receiptExpected,
        Clock,
        "success",
      ],
      [
        "paymentExpected",
        "Dự chi (gồm chờ duyệt)",
        data.paymentExpected,
        Clock,
        "warning",
      ],
    ];
    const max = Math.max(...items.map((item) => item[2]));
    const rows = items.map((item) => ({
      ...row(...item),
      share: max > 0 ? (item[2] / max) * 100 : 0,
    }));
    return { paid: rows.slice(0, 2), expected: rows.slice(2) };
  };
  const { paid, expected } = flows(dashboard);
  const weekRows = week
    ? [
        {
          label: `${t("v2.garageCashflow.tabs.stats.thisWeek", "Tuần này")} (${formatShortPeriod(week.range)})`,
        },
        {
          label: t("v2.garageCashflow.tabs.stats.voucherCount", "Số phiếu"),
          value: String(week.dashboard.voucherCount),
          icon: Receipt,
        },
        ...flows(week.dashboard).paid,
        ...flows(week.dashboard).expected,
      ]
    : [];
  const periodRows = period
    ? [
        {
          label: t("v2.garageCashflow.period.label", "Kỳ"),
          value: formatPeriod(period),
          icon: CalendarDays,
        },
      ]
    : [];
  return {
    [GarageCashflowTab.OVERVIEW]: {
      tooltipRows: [
        heading("periodGroup", "Trong kỳ"),
        ...periodRows,
        ...paid,
        row(
          "netPaid",
          "Chênh lệch thu – chi",
          dashboard.netPaid,
          Scale,
          dashboard.netPaid < 0 ? "danger" : "success",
        ),
        heading("expectedGroup", "Dự kiến"),
        ...expected,
      ],
      metrics: [
        {
          value: formatCompactCurrency(dashboard.receiptPaid),
          fullValue: formatFullCurrency(dashboard.receiptPaid),
          icon: ArrowDownCircle,
          tone: "success",
          tooltip: t("v2.garageCashflow.tabs.stats.receiptPaid", "Đã thu"),
        },
        {
          value: formatCompactCurrency(dashboard.paymentPaid),
          fullValue: formatFullCurrency(dashboard.paymentPaid),
          icon: ArrowUpCircle,
          tone: "warning",
          tooltip: t("v2.garageCashflow.tabs.stats.paymentPaid", "Đã chi"),
        },
      ],
    },
    [GarageCashflowTab.VOUCHERS]: {
      tooltipRows: [
        heading("periodGroup", "Trong kỳ"),
        ...periodRows,
        ...paid,
        heading("expectedGroup", "Dự kiến"),
        ...expected,
        ...weekRows,
      ],
      badgeCount: dashboard.voucherCount,
      badgeCountSuffix: t(
        "v2.garageCashflow.tabs.stats.vouchersSuffix",
        "phiếu",
      ),
      metrics: [
        {
          value: formatCompactCurrency(dashboard.receiptExpected),
          fullValue: formatFullCurrency(dashboard.receiptExpected),
          icon: ArrowDownCircle,
          tone: "success",
          tooltip: t(
            "v2.garageCashflow.tabs.stats.receiptExpected",
            "Dự thu (gồm chờ duyệt)",
          ),
        },
        {
          value: formatCompactCurrency(dashboard.paymentExpected),
          fullValue: formatFullCurrency(dashboard.paymentExpected),
          icon: ArrowUpCircle,
          tone: "warning",
          tooltip: t(
            "v2.garageCashflow.tabs.stats.paymentExpected",
            "Dự chi (gồm chờ duyệt)",
          ),
        },
      ],
    },
  };
}
