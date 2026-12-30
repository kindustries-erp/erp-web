import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { V2_ELEVATED_SURFACE_CLASS } from "@/v2/shared/constants/v2Surface";
import { V2Tone } from "@/v2/shared/constants/v2Tone";
import {
  useV2PeriodTrend,
  type V2TrendOptions,
} from "@/v2/shared/hooks/useV2PeriodTrend";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowDashboardSummary } from "../../../domain/types/cashflowVoucher.types";

export interface CashflowKpiGridProps {
  summary?: CashflowDashboardSummary;
  /** Số của khoảng so sánh; thiếu `previous` hoặc `range` thì không hiện dòng so sánh */
  previous?: CashflowDashboardSummary;
  range?: V2PeriodRange | null;
  loading?: boolean;
  className?: string;
}

const PAID_CARDS: ({
  key: "receiptPaid" | "paymentPaid" | "netPaid";
  Icon: typeof TrendingUp;
  tone: V2Tone;
} & V2TrendOptions)[] = [
  { key: "receiptPaid", Icon: ArrowDownLeft, tone: V2Tone.SUCCESS },
  // Chi nhiều hơn chưa hẳn là xấu nên không tô màu.
  {
    key: "paymentPaid",
    Icon: ArrowUpRight,
    tone: V2Tone.WARNING,
    neutral: true,
  },
  { key: "netPaid", Icon: TrendingUp, tone: V2Tone.NEUTRAL },
];
const EXPECTED = ["receiptExpected", "paymentExpected"] as const;
const NO_RANGE: V2PeriodRange = {
  from: "",
  to: "",
  compareFrom: "",
  compareTo: "",
};

/** Bốn ô: tiền vào, tiền ra, dòng tiền ròng (âm tô đỏ) kèm so sánh kỳ trước, và ô dự thu, dự chi. */
export const CashflowKpiGrid: React.FC<CashflowKpiGridProps> = ({
  summary,
  previous,
  range,
  loading = false,
  className,
}) => {
  const { t } = useV2Translation();
  const trend = useV2PeriodTrend(range ?? NO_RANGE);
  const amount = (key: keyof CashflowDashboardSummary) =>
    summary ? formatAmount(summary[key]) : "—";
  const netTone =
    summary && (summary.netPaid < 0 ? "text-down-fg" : "text-up-fg");

  return (
    <div
      data-testid="cashflow-kpi-grid"
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4",
        className,
      )}
    >
      {PAID_CARDS.map(({ key, Icon, tone, neutral }) => (
        <div key={key} data-testid={`cashflow-kpi-${key}`} className="min-w-0">
          <V2StatCard
            elevated
            className="h-full"
            label={t(`v2.cashflowVouchers.kpi.${key}`)}
            icon={<Icon className="h-4 w-4" />}
            iconTone={tone}
            value={amount(key)}
            valueClassName={key === "netPaid" ? netTone : undefined}
            loading={loading}
            trend={
              summary && previous && range
                ? trend(summary[key], previous[key], { neutral })
                : undefined
            }
          />
        </div>
      ))}
      <div
        className={cn(
          "grid grid-cols-2 gap-3 p-4 xl:grid-cols-1 xl:gap-2",
          V2_ELEVATED_SURFACE_CLASS,
        )}
      >
        {EXPECTED.map((key, index) => (
          <div
            key={key}
            data-testid={`cashflow-kpi-${key}`}
            className={cn(
              "flex min-w-0 flex-col gap-0.5",
              index > 0 &&
                "border-l border-border pl-3 xl:border-l-0 xl:border-t xl:pl-0 xl:pt-2",
            )}
          >
            <V2Text as="span" color="muted">
              {t(`v2.cashflowVouchers.kpi.${key}`)}
            </V2Text>
            {loading ? (
              <V2Skeleton className="h-6 w-24" />
            ) : (
              <V2Text
                as="span"
                weight="semibold"
                className="text-base tabular-nums"
              >
                {amount(key)}
              </V2Text>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
