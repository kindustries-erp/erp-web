import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Percent,
  Receipt,
  Scale,
} from "lucide-react";
import type { InvoiceDirection } from "@/v2/core/invoices";
import type {
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";

type Translate = (key: string, fallback: string) => string;

export interface InvoiceTabChipStats {
  metrics?: V2TabMetric[];
  tooltipRows?: V2TabTooltipRow[];
}

/** Số liệu bán ra / mua vào tháng này cho chip tab Tổng quan từ `V2StatsResponse`. */
export function buildInvoiceOverviewChipStats(
  stats: V2StatsResponse | undefined,
  t: Translate,
): InvoiceTabChipStats {
  if (!stats) return {};
  const outTotal = stats.groups.directionTotal?.OUT ?? 0;
  const inTotal = stats.groups.directionTotal?.IN ?? 0;
  const diff = outTotal - inTotal;
  const max = Math.max(outTotal, inTotal);

  const metrics: V2TabMetric[] = [
    {
      value: formatCompactCurrency(outTotal),
      fullValue: formatFullCurrency(outTotal),
      icon: ArrowUpRight,
      tone: "success",
      tooltip: t("v2.invoices.tabs.stats.outTotal", "Bán ra tháng này"),
    },
    {
      value: formatCompactCurrency(inTotal),
      fullValue: formatFullCurrency(inTotal),
      icon: ArrowDownLeft,
      tone: "warning",
      tooltip: t("v2.invoices.tabs.stats.inTotal", "Mua vào tháng này"),
    },
  ];

  const tooltipRows: V2TabTooltipRow[] = [
    { label: t("v2.invoices.tabs.stats.monthGroup", "Trong tháng này") },
    {
      label: t("v2.invoices.tabs.stats.outTotal", "Bán ra tháng này"),
      value: formatFullCurrency(outTotal),
      icon: ArrowUpRight,
      tone: "success",
      share: max > 0 ? (outTotal / max) * 100 : 0,
    },
    {
      label: t("v2.invoices.tabs.stats.inTotal", "Mua vào tháng này"),
      value: formatFullCurrency(inTotal),
      icon: ArrowDownLeft,
      tone: "warning",
      share: max > 0 ? (inTotal / max) * 100 : 0,
    },
    {
      label: t("v2.invoices.tabs.stats.netDiff", "Chênh lệch bán – mua"),
      value: formatFullCurrency(diff),
      icon: Scale,
      tone: diff < 0 ? "danger" : "success",
    },
  ];

  return { metrics, tooltipRows };
}

/** Số liệu tổng tiền & tiền trước thuế tháng này cho chip tab Mua vào / Bán ra từ `V2StatsResponse`. */
export function buildInvoiceDirectionChipStats(
  direction: InvoiceDirection,
  stats: V2StatsResponse | undefined,
  t: Translate,
): InvoiceTabChipStats {
  if (!stats) return {};
  const total = stats.groups.directionTotal?.[direction] ?? 0;
  const preVat = stats.groups.directionPreVat?.[direction] ?? 0;
  const vat = Math.max(0, total - preVat);
  const tone = direction === "OUT" ? "success" : "warning";

  const metrics: V2TabMetric[] = [
    {
      value: formatCompactCurrency(total),
      fullValue: formatFullCurrency(total),
      icon: Coins,
      tone,
      tooltip: t("v2.invoices.tabs.stats.totalAmount", "Tổng tiền tháng này"),
    },
    {
      value: formatCompactCurrency(preVat),
      fullValue: formatFullCurrency(preVat),
      icon: Receipt,
      tooltip: t("v2.invoices.tabs.stats.preVatAmount", "Trước thuế tháng này"),
    },
  ];

  const tooltipRows: V2TabTooltipRow[] = [
    { label: t("v2.invoices.tabs.stats.monthGroup", "Trong tháng này") },
    {
      label: t("v2.invoices.tabs.stats.totalAmount", "Tổng tiền tháng này"),
      value: formatFullCurrency(total),
      icon: Coins,
      tone,
    },
    {
      label: t("v2.invoices.tabs.stats.preVatAmount", "Trước thuế tháng này"),
      value: formatFullCurrency(preVat),
      icon: Receipt,
    },
    {
      label: t("v2.invoices.tabs.stats.vatAmount", "Thuế GTGT tháng này"),
      value: formatFullCurrency(vat),
      icon: Percent,
    },
  ];

  return { metrics, tooltipRows };
}
