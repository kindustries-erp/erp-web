import {
  AlarmClock,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Percent,
  Scale,
  Sigma,
} from "lucide-react";
import {
  DEBT_AGING_HORIZONS,
  debtHorizonTone,
  type DebtAnalytics,
  type DebtTone,
} from "@/v2/core/debts";
import type {
  V2TabMetric,
  V2TabTooltipRow,
  V2TabTooltipTone,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";

type Translate = (key: string, fallback: string) => string;

const TOOLTIP_TONE: Record<DebtTone, V2TabTooltipTone> = {
  emerald: "success",
  slate: "neutral",
  orange: "orange",
  amber: "warning",
  rose: "danger",
};

const percent = (value: number) => `${Math.round(value * 10) / 10}%`;

interface DebtChipStat {
  metrics: V2TabMetric[];
  tooltipRows: V2TabTooltipRow[];
}

/** 5 mốc tuổi nợ của một chiều: dòng chi tiết, thanh chồng và số quá hạn trên 30 ngày. */
function buildAging(
  horizons: DebtAnalytics["timeHorizons"],
  side: "receivable" | "payable",
  t: Translate,
) {
  const amounts = DEBT_AGING_HORIZONS.map((horizon) => ({
    horizon,
    amount: horizons[horizon]?.[side] ?? 0,
    tone: TOOLTIP_TONE[debtHorizonTone(horizon)],
  }));
  const total = amounts.reduce((sum, item) => sum + item.amount, 0);
  const share = (amount: number) => (total > 0 ? (amount / total) * 100 : 0);
  return {
    rows: amounts.map(({ horizon, amount, tone }) => ({
      label: t(`v2.debts.horizons.${horizon}`, horizon),
      value: `${formatFullCurrency(amount)} · ${percent(share(amount))}`,
      tone,
      share: share(amount),
    })),
    segments: amounts.map(({ amount, tone }) => ({
      share: share(amount),
      tone,
    })),
    // Ba mốc cuối là nợ quá hạn trên 30 ngày.
    overdue: amounts.slice(2).reduce((sum, item) => sum + item.amount, 0),
  };
}

/** Số liệu công nợ cho chip Phải thu, Phải trả và phần công nợ trong tooltip chip Tổng quan. */
export function buildGarageDebtsChipStats(
  analytics: Pick<DebtAnalytics, "summary" | "timeHorizons"> | undefined,
  t: Translate,
): {
  receivable?: DebtChipStat;
  payable?: DebtChipStat;
  overviewRows: V2TabTooltipRow[];
} {
  if (!analytics) return { overviewRows: [] };
  const { summary, timeHorizons } = analytics;
  const label = (key: string, fallback: string) =>
    t(`v2.debtsGarage.tabs.stats.${key}`, fallback);
  const money = (
    key: string,
    fallback: string,
    amount: number,
    extra: Partial<V2TabTooltipRow>,
  ) => ({
    label: label(key, fallback),
    value: formatFullCurrency(amount),
    ...extra,
  });
  const rate = (
    key: string,
    fallback: string,
    value: number,
    tone: V2TabTooltipTone,
  ) => ({
    label: label(key, fallback),
    value: percent(value),
    icon: Percent,
    tone,
    share: value,
  });
  const metric = (amount: number, icon: V2TabMetric["icon"]): V2TabMetric => ({
    value: formatCompactCurrency(amount),
    fullValue: formatFullCurrency(amount),
    icon,
  });
  const stillReceivable = money(
    "remainingReceivable",
    "Còn phải thu",
    summary.remainingReceivable,
    { icon: ArrowDownCircle, tone: "success" },
  );
  const stillPayable = money(
    "remainingPayable",
    "Còn phải trả",
    summary.remainingPayable,
    { icon: ArrowUpCircle, tone: "warning" },
  );
  const receivableAging = buildAging(timeHorizons, "receivable", t);
  const payableAging = buildAging(timeHorizons, "payable", t);
  const agingHeading = { label: label("aging", "Tuổi nợ") };
  const summaryHeading = { label: label("summary", "Tổng hợp công nợ") };

  return {
    receivable: {
      metrics: [metric(summary.remainingReceivable, ArrowDownCircle)],
      tooltipRows: [
        summaryHeading,
        money("totalReceivable", "Tổng phải thu", summary.totalReceivable, {
          icon: Sigma,
        }),
        money("paidReceivable", "Đã thu", summary.paidReceivable, {
          icon: CheckCircle2,
          tone: "success",
        }),
        stillReceivable,
        rate("collectionRate", "Tỷ lệ thu", summary.collectionRate, "success"),
        agingHeading,
        ...receivableAging.rows,
      ],
    },
    payable: {
      metrics: [metric(summary.remainingPayable, ArrowUpCircle)],
      tooltipRows: [
        summaryHeading,
        money("totalPayable", "Tổng phải trả", summary.totalPayable, {
          icon: Sigma,
        }),
        money("paidPayable", "Đã trả", summary.paidPayable, {
          icon: CheckCircle2,
          tone: "success",
        }),
        stillPayable,
        rate("paymentRate", "Tỷ lệ trả", summary.paymentRate, "warning"),
        agingHeading,
        ...payableAging.rows,
      ],
    },
    overviewRows: [
      { label: t("v2.debtsGarage.overviewSection.title", "Công nợ") },
      stillReceivable,
      stillPayable,
      money("netBalance", "Chênh lệch thu – trả", summary.netBalance, {
        icon: Scale,
        tone: summary.netBalance < 0 ? "danger" : "success",
      }),
      money(
        "agingReceivable",
        "Phải thu quá 30 ngày",
        receivableAging.overdue,
        { icon: AlarmClock, segments: receivableAging.segments },
      ),
      money("agingPayable", "Phải trả quá 30 ngày", payableAging.overdue, {
        icon: AlarmClock,
        segments: payableAging.segments,
      }),
    ],
  };
}
