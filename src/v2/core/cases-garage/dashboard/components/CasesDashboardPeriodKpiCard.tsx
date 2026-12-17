import { V2Text } from "@/v2/shared/components/atoms";
import { V2OverviewCard } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  ClassificationMiniDonut,
  CollectionRateRing,
  type MiniDonutSlice,
} from "./CasesDashboardMiniDonuts";

export type DashboardStageKey =
  | "intake"
  | "quotation"
  | "inProgress"
  | "completed";

export interface PeriodStageCount {
  key: DashboardStageKey;
  vehicles: number;
  amount: number;
}

export type PeriodClassificationSlice = MiniDonutSlice;

export interface PeriodKpiCardProps {
  title: string;
  vehicles: number;
  cases: number;
  totalAmountWithTax: number;
  revenue: number;
  profit: number;
  paidAmount: number;
  outstandingAmount: number;
  collectionRate: number;
  stages: PeriodStageCount[];
  classifications: PeriodClassificationSlice[];
  onCardClick?: () => void;
  onStageClick?: (stage: DashboardStageKey) => void;
  testId?: string;
}

const STAGE_STYLES: Record<DashboardStageKey, string> = {
  intake:
    "border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20",
  quotation:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20",
  inProgress:
    "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20",
  completed:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20",
};

const STAGE_DEFAULTS: Record<DashboardStageKey, string> = {
  intake: "Tiếp nhận",
  quotation: "Báo giá",
  inProgress: "Đang sửa",
  completed: "Hoàn tất",
};

/** Thẻ KPI kỳ chuẩn V2 khớp bố cục V1: xe + tiền rút gọn, 2 donut song song, tiến độ thu và 4 pill giai đoạn. */
export function CasesDashboardPeriodKpiCard({
  title,
  vehicles,
  cases,
  totalAmountWithTax,
  revenue,
  profit,
  paidAmount,
  outstandingAmount,
  collectionRate,
  stages,
  classifications,
  onCardClick,
  onStageClick,
  testId,
}: PeriodKpiCardProps) {
  const { t } = useV2Translation();
  const rate = Math.max(0, Math.min(100, collectionRate));

  return (
    <V2OverviewCard
      as="section"
      padding="md"
      className="flex flex-col gap-3 hover:border-border/60"
      data-testid={testId}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onCardClick}
          disabled={!onCardClick}
          className="flex flex-col items-start gap-0.5 text-left disabled:cursor-default"
        >
          <V2Text variant="label" color="muted">
            {title}
          </V2Text>
          <div
            className="flex items-baseline gap-1.5"
            data-testid={testId ? `${testId}-counts` : undefined}
          >
            <V2Text variant="h3">
              {formatNumber(vehicles)}{" "}
              {t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe")}
            </V2Text>
            <span className="text-xs text-muted-foreground">
              ({formatCompactCurrency(totalAmountWithTax)})
            </span>
          </div>
          <V2Text variant="caption" color="muted">
            {formatNumber(cases)}{" "}
            {t("v2.garageCasesDashboard.kpi.casesUnit", "lệnh")} ·{" "}
            {t("v2.casesDashboardGarage.revenueShort", "DT")}:{" "}
            {formatCompactCurrency(revenue)} ·{" "}
            {t("v2.casesDashboardGarage.profitShort", "Lãi")}:{" "}
            {formatCompactCurrency(profit)}
          </V2Text>
        </button>

        <div
          className="flex shrink-0 items-center gap-1.5"
          title={formatAmount(totalAmountWithTax)}
        >
          <ClassificationMiniDonut slices={classifications} total={vehicles} />
          <CollectionRateRing rate={rate} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/50">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${rate}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            {t("v2.casesDashboardGarage.paid", "Đã thu")}:{" "}
            <strong className="text-foreground">
              {formatCompactCurrency(paidAmount)}
            </strong>
          </span>
          <span>
            {t("v2.casesDashboardGarage.outstanding", "Còn nợ")}:{" "}
            <strong className="text-amber-600 dark:text-amber-400">
              {formatCompactCurrency(outstandingAmount)}
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {stages.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => onStageClick?.(s.key)}
            disabled={!onStageClick}
            data-testid={testId ? `${testId}-stage-${s.key}` : undefined}
            className={`flex flex-col items-start rounded-lg border px-2 py-1.5 text-left transition-colors disabled:cursor-default ${STAGE_STYLES[s.key]}`}
          >
            <span className="truncate text-[10px] font-medium">
              {t(
                `v2.garageCasesDashboard.stage.${s.key}`,
                STAGE_DEFAULTS[s.key],
              )}
            </span>
            <span className="text-xs font-bold">
              {formatNumber(s.vehicles)}
            </span>
            <span className="truncate text-[10px] opacity-80">
              {formatCompactCurrency(s.amount)}
            </span>
          </button>
        ))}
      </div>
    </V2OverviewCard>
  );
}
