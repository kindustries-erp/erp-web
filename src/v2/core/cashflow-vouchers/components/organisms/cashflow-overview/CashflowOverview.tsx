import * as React from "react";
import {
  V2Button,
  V2PeriodBar,
  V2Skeleton,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowOverviewProps } from "./CashflowOverview.type";
import { CashflowOverviewBreakdown } from "./CashflowOverviewBreakdown";
import { CashflowOverviewCharts } from "./CashflowOverviewCharts";
import { CashflowOverviewKpis } from "./CashflowOverviewKpis";
import { CashflowUnclassifiedBanner } from "./CashflowUnclassifiedBanner";

/** Tab Tổng quan dòng tiền: chọn kỳ, số dư, thu chi 12 tháng, mục đích, tài khoản, khoản chi lớn. */
export const CashflowOverview: React.FC<CashflowOverviewProps> = ({
  data,
  isLoading,
  isError,
  onRetry,
  period,
  range,
  onPeriodChange,
  sources,
  onOpenMonth,
  onOpenPurpose,
  onOpenUnclassified,
  onOpenAccount,
  onOpenVoucher,
  onOpenPartners,
}) => {
  const { t } = useV2Translation();
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);

  return (
    <V2Stack className="min-h-0 flex-1 gap-4 overflow-y-auto pb-4">
      <V2PeriodBar
        value={period}
        onValueChange={onPeriodChange}
        note={o("note")}
      />
      {isError ? (
        <div className="flex flex-col items-center gap-2 py-10">
          <V2Text as="p" variant="body-sm" color="muted" role="alert">
            {o("loadError")}
          </V2Text>
          <V2Button type="button" variant="outline" onClick={onRetry}>
            {o("retry")}
          </V2Button>
        </div>
      ) : isLoading || !data ? (
        <div
          role="status"
          aria-label={o("loading")}
          className="grid gap-4 lg:grid-cols-2"
        >
          <V2Skeleton className="h-28 w-full lg:col-span-2" />
          <V2Skeleton className="h-72 w-full" />
          <V2Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <CashflowOverviewKpis data={data} range={range} />
          <CashflowUnclassifiedBanner
            count={data.unclassifiedCount}
            total={data.totals.count}
            sources={sources}
            onOpen={onOpenUnclassified}
          />
          <CashflowOverviewCharts data={data} onOpenMonth={onOpenMonth} />
          <CashflowOverviewBreakdown
            data={data}
            onOpenPurpose={onOpenPurpose}
            onOpenAccount={onOpenAccount}
            onOpenVoucher={onOpenVoucher}
            onOpenPartners={onOpenPartners}
          />
        </>
      )}
    </V2Stack>
  );
};
CashflowOverview.displayName = "CashflowOverview";
