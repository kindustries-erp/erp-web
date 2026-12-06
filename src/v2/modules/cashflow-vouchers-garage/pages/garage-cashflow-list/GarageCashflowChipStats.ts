import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import type { V2TabMetric } from "@/v2/shared/components/molecules/v2-tab-bar";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCashflowDashboard } from "../../api";
import { GarageCashflowTab } from "./garageCashflowList.config";

export interface GarageCashflowChipStat {
  badgeCount?: number;
  badgeCountSuffix?: string;
  metrics?: V2TabMetric[];
}

export type GarageCashflowChipStats = Partial<
  Record<GarageCashflowTab, GarageCashflowChipStat>
>;

type Translate = (key: string, fallback: string) => string;

/**
 * Số liệu chip của trang thu chi, lấy từ `GET dashboard` (phiếu đã hủy không tính).
 * Tổng quan: đã thu, đã chi. Phiếu thu chi: số phiếu trong kỳ, dự thu và dự chi (dự chi gồm cả chờ duyệt).
 */
export function buildGarageCashflowChipStats(
  dashboard: GarageCashflowDashboard | undefined,
  t: Translate,
): GarageCashflowChipStats {
  if (!dashboard) return {};
  return {
    [GarageCashflowTab.OVERVIEW]: {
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
