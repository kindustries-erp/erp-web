import * as React from "react";
import { CashflowKpiGrid } from "@/v2/core/cashflow-vouchers";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DateRangePicker,
  buildV2DatePresets,
  type V2DateRangeValue,
} from "@/v2/shared/components/molecules/v2-date-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useGarageCashflowDashboardQuery } from "../../../api";

export interface GarageCashflowOverviewTabProps {
  period: V2DateRangeValue;
  onPeriodChange: (period: V2DateRangeValue) => void;
}

/** Tab Tổng quan: số tổng thu chi của kỳ (phiếu đã hủy không tính). */
export const GarageCashflowOverviewTab: React.FC<
  GarageCashflowOverviewTabProps
> = ({ period, onPeriodChange }) => {
  const { t } = useV2Translation();
  const presets = React.useMemo(() => buildV2DatePresets(t), [t]);
  const { data, isLoading, isError } = useGarageCashflowDashboardQuery(
    period.from,
    period.to,
  );

  return (
    <div className="flex flex-col gap-4" data-testid="garage-cashflow-overview">
      <div className="flex flex-wrap items-center gap-2">
        <V2Text as="h2" weight="semibold" className="w-full">
          {t("v2.garageCashflow.overview.cashflowTitle")}
        </V2Text>
        <V2Text variant="label">{t("v2.garageCashflow.period.label")}</V2Text>
        <V2DateRangePicker
          value={period}
          onValueChange={onPeriodChange}
          presets={presets}
          placeholder={t("v2.garageCashflow.period.placeholder")}
          aria-label={t("v2.garageCashflow.period.label")}
          triggerClassName="min-h-[44px] sm:min-h-0"
        />
      </div>
      {isError && (
        <V2Text variant="caption" color="destructive" role="alert">
          {t("v2.cashflowVouchers.kpi.loadError")}
        </V2Text>
      )}
      <CashflowKpiGrid summary={data} loading={isLoading} />
    </div>
  );
};
