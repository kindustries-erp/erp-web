import * as React from "react";
import {
  V2Button,
  V2PeriodBar,
  V2Skeleton,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { InvoiceDashboardCharts } from "./InvoiceDashboardCharts";
import { InvoiceDashboardKpis } from "./InvoiceDashboardKpis";
import type { InvoiceShapeDashboardProps } from "./InvoiceShapeDashboard.type";

/** Tab Tổng quan hóa đơn: chọn kỳ, bốn thẻ số, biểu đồ 12 tháng và đối tác lớn nhất. */
export const InvoiceShapeDashboard: React.FC<InvoiceShapeDashboardProps> = ({
  data,
  isLoading,
  isError,
  onRetry,
  period,
  range,
  onPeriodChange,
  onOpenMonth,
  onOpenPartner,
}) => {
  const { t } = useV2Translation();

  return (
    <V2Stack className="min-h-0 flex-1 gap-4 overflow-y-auto pb-4">
      <V2PeriodBar
        value={period}
        onValueChange={onPeriodChange}
        note={t("v2.invoices.dashboard.note")}
      />
      {isError ? (
        <div className="flex flex-col items-center gap-2 py-10">
          <V2Text as="p" variant="body-sm" color="muted" role="alert">
            {t("v2.invoices.dashboard.loadError")}
          </V2Text>
          <V2Button type="button" variant="outline" onClick={onRetry}>
            {t("v2.invoices.dashboard.retry")}
          </V2Button>
        </div>
      ) : isLoading || !data ? (
        <div
          role="status"
          aria-label={t("v2.invoices.dashboard.loading")}
          className="grid gap-4 lg:grid-cols-2"
        >
          <V2Skeleton className="h-28 w-full lg:col-span-2" />
          <V2Skeleton className="h-72 w-full" />
          <V2Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <InvoiceDashboardKpis data={data} range={range} />
          <InvoiceDashboardCharts
            data={data}
            onOpenMonth={onOpenMonth}
            onOpenPartner={onOpenPartner}
          />
        </>
      )}
    </V2Stack>
  );
};
InvoiceShapeDashboard.displayName = "InvoiceShapeDashboard";
