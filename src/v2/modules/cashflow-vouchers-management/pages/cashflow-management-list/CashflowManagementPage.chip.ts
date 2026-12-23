import { ArrowDownCircle, ArrowUpCircle, Scale } from "lucide-react";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";

export interface CashflowTabChipStats {
  badgeCount?: number;
  badgeCountSuffix?: string;
  hidePercentage?: boolean;
  metrics?: V2TabMetric[];
  tooltipRows?: V2TabTooltipRow[];
}

function buildGroupRows(
  heading: string,
  cashIn: number,
  cashOut: number,
  t: (key: string) => string,
): V2TabTooltipRow[] {
  const net = cashIn - cashOut;
  const max = Math.max(cashIn, cashOut);
  return [
    { label: heading },
    {
      label: t("v2.cashflowManagement.tabs.stats.cashIn"),
      value: formatFullCurrency(cashIn),
      icon: ArrowDownCircle,
      tone: "success",
      share: max > 0 ? (cashIn / max) * 100 : 0,
    },
    {
      label: t("v2.cashflowManagement.tabs.stats.cashOut"),
      value: formatFullCurrency(cashOut),
      icon: ArrowUpCircle,
      tone: "warning",
      share: max > 0 ? (cashOut / max) * 100 : 0,
    },
    {
      label: t("v2.cashflowManagement.tabs.stats.net"),
      value: formatFullCurrency(net),
      icon: Scale,
      tone: net < 0 ? "danger" : "success",
    },
  ];
}

/** Dựng badge, metrics thu/chi và tooltip chia group từng tài khoản từ `V2StatsResponse`. */
export function buildCashflowTabChipStats(
  sourceType: CashflowSourceType,
  stats: V2StatsResponse | undefined,
  t: (key: string) => string,
): CashflowTabChipStats {
  if (!stats) return {};
  const count = stats.groups.sourceCount?.[sourceType] ?? 0;
  const cashIn = stats.groups.sourceCashIn?.[sourceType] ?? 0;
  const cashOut = stats.groups.sourceCashOut?.[sourceType] ?? 0;
  const txSuffix = t("v2.cashflowManagement.tabs.stats.txSuffix");

  const metrics: V2TabMetric[] = [
    {
      value: formatCompactCurrency(cashIn),
      fullValue: formatFullCurrency(cashIn),
      icon: ArrowDownCircle,
      tone: "success",
      tooltip: t("v2.cashflowManagement.tabs.stats.cashIn"),
    },
    {
      value: formatCompactCurrency(cashOut),
      fullValue: formatFullCurrency(cashOut),
      icon: ArrowUpCircle,
      tone: "warning",
      tooltip: t("v2.cashflowManagement.tabs.stats.cashOut"),
    },
  ];

  const countMap =
    sourceType === "BANK"
      ? stats.groups.bankAccountCount
      : stats.groups.cashBookCount;
  const inMap =
    sourceType === "BANK"
      ? stats.groups.bankAccountCashIn
      : stats.groups.cashBookCashIn;
  const outMap =
    sourceType === "BANK"
      ? stats.groups.bankAccountCashOut
      : stats.groups.cashBookCashOut;

  const accountKeys = [
    ...new Set([
      ...Object.keys(countMap ?? {}),
      ...Object.keys(inMap ?? {}),
      ...Object.keys(outMap ?? {}),
    ]),
  ];

  const groupKey =
    sourceType === "BANK"
      ? "v2.cashflowManagement.tabs.stats.bankGroup"
      : "v2.cashflowManagement.tabs.stats.cashGroup";

  const tooltipRows: V2TabTooltipRow[] =
    accountKeys.length > 0
      ? accountKeys.flatMap((name) =>
          buildGroupRows(
            `${name} (${countMap?.[name] ?? 0} ${txSuffix})`,
            inMap?.[name] ?? 0,
            outMap?.[name] ?? 0,
            t,
          ),
        )
      : buildGroupRows(t(groupKey), cashIn, cashOut, t);

  // Khoản trả trước / nhận trước còn chờ hóa đơn (đếm trên mọi nguồn trong phạm vi xem).
  const pending = stats.groups.invoiceStatusCount?.PENDING ?? 0;
  if (pending > 0) {
    tooltipRows.push({
      label: t("v2.cashflowVouchers.invoiceStatus.PENDING"),
      value: `${pending} ${txSuffix}`,
      tone: "warning",
    });
  }

  return {
    badgeCount: count,
    badgeCountSuffix: txSuffix,
    hidePercentage: true,
    metrics,
    tooltipRows,
  };
}
