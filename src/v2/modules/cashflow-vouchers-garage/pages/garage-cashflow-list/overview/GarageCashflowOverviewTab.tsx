import * as React from "react";
import { BarChart3, Wallet } from "lucide-react";
import {
  CashflowKpiGrid,
  CashflowMonthChart,
} from "@/v2/core/cashflow-vouchers";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DateRangePicker,
  buildV2DatePresets,
  type V2DateRangeValue,
} from "@/v2/shared/components/molecules/v2-date-picker";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCashflowDashboardQuery } from "../../../api";
import { resolveComparePeriod } from "./garageCashflowPeriod.helper";

export interface GarageCashflowOverviewTabProps {
  period: V2DateRangeValue;
  onPeriodChange: (period: V2DateRangeValue) => void;
  /** Bấm một tháng (`yyyy-MM`) trên biểu đồ */
  onOpenMonth?: (month: string) => void;
}

/** Tab Tổng quan: số tổng thu chi của kỳ so với kỳ trước, và biểu đồ 12 tháng (phiếu đã hủy không tính). */
export const GarageCashflowOverviewTab: React.FC<
  GarageCashflowOverviewTabProps
> = ({ period, onPeriodChange, onOpenMonth }) => {
  const { t } = useV2Translation();
  const presets = React.useMemo(() => buildV2DatePresets(t), [t]);
  const range = React.useMemo(() => resolveComparePeriod(period), [period]);
  const { data, isLoading, isError } = useGarageCashflowDashboardQuery(
    period.from,
    period.to,
  );
  const { data: previous } = useGarageCashflowDashboardQuery(
    range?.compareFrom,
    range?.compareTo,
    !!range,
  );
  const count =
    data &&
    t("v2.cashflowVouchers.kpi.voucherCount", { count: data.voucherCount });

  return (
    <div className="flex flex-col gap-4" data-testid="garage-cashflow-overview">
      <V2OverviewSectionHeader
        title={t("v2.garageCashflow.overview.cashflowTitle")}
        icon={<Wallet className="h-3.5 w-3.5" />}
        description={count}
        rightSlot={
          <V2DateRangePicker
            value={period}
            onValueChange={onPeriodChange}
            presets={presets}
            placeholder={t("v2.garageCashflow.period.placeholder")}
            aria-label={t("v2.garageCashflow.period.label")}
            triggerClassName="min-h-[44px] sm:min-h-0"
          />
        }
      />
      {isError && (
        <V2Text variant="caption" color="destructive" role="alert">
          {t("v2.cashflowVouchers.kpi.loadError")}
        </V2Text>
      )}
      <CashflowKpiGrid
        summary={data}
        previous={previous}
        range={range}
        loading={isLoading}
      />
      {count && (
        <V2Text variant="caption" color="muted" className="lg:hidden">
          {count}
        </V2Text>
      )}
      {(isLoading || !!data?.months?.length) && (
        <>
          <V2OverviewSectionHeader
            title={t("v2.garageCashflow.overview.monthsTitle")}
            icon={<BarChart3 className="h-3.5 w-3.5" />}
          />
          <CashflowMonthChart
            months={data?.months}
            loading={isLoading}
            onSelectMonth={onOpenMonth}
          />
        </>
      )}
    </div>
  );
};
