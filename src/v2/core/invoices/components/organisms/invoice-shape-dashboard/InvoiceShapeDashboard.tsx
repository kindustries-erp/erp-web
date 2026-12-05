import * as React from "react";
import {
  V2BarChart,
  V2Button,
  V2DonutChart,
  V2EmptyState,
  V2LineChart,
  V2Panel,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  toMillion,
  type InvoiceDashboardView,
} from "../../../domain/rules/invoiceDashboard.logic";
import { InvoiceDashboardKpis } from "./InvoiceDashboardKpis";

export interface InvoiceShapeDashboardProps {
  data?: InvoiceDashboardView;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

/** Tab Tổng quan: KPI, xu hướng dòng tiền, cơ cấu đối tác, VAT theo tháng */
export const InvoiceShapeDashboard: React.FC<InvoiceShapeDashboardProps> = ({
  data,
  isLoading,
  isError,
  onRetry,
}) => {
  const { t } = useV2Translation();
  const million = React.useCallback(
    (value: number) =>
      `${toMillion(value).toLocaleString("vi-VN")} ${t("v2.invoices.dashboard.millionShort", "tr")}`,
    [t],
  );

  if (isLoading) {
    return (
      <V2Text
        as="p"
        variant="body-sm"
        color="muted"
        className="py-10 text-center"
      >
        {t("v2.invoices.dashboard.loading", "Đang tải tổng quan...")}
      </V2Text>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center gap-2 py-10">
        <V2Text as="p" variant="body-sm" color="muted">
          {t(
            "v2.invoices.dashboard.loadError",
            "Không tải được tổng quan hóa đơn.",
          )}
        </V2Text>
        <V2Button type="button" variant="ghost" size="sm" onClick={onRetry}>
          {t("v2.invoices.dashboard.retry", "Thử lại")}
        </V2Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4">
      <InvoiceDashboardKpis kpis={data.kpis} />
      <div className="grid gap-4 lg:grid-cols-3">
        <V2Panel
          title={t(
            "v2.invoices.dashboard.cashTrendTitle",
            "Xu hướng dòng tiền",
          )}
          className="lg:col-span-2"
        >
          <V2LineChart
            area
            labels={data.labels}
            series={data.cashSeries}
            formatValue={million}
            ariaLabel={t(
              "v2.invoices.dashboard.cashTrendAria",
              "Xu hướng dòng tiền theo tháng",
            )}
          />
        </V2Panel>
        <V2Panel
          title={t(
            "v2.invoices.dashboard.partnerShareTitle",
            "Cơ cấu đối tác (bán ra)",
          )}
        >
          {data.partnerLabels.length === 0 ? (
            <V2EmptyState
              title={t(
                "v2.invoices.dashboard.partnerShareEmpty",
                "Chưa có dữ liệu đối tác.",
              )}
            />
          ) : (
            <V2DonutChart
              labels={data.partnerLabels}
              values={data.partnerShare}
              formatValue={(v) => `${v}%`}
              ariaLabel={t(
                "v2.invoices.dashboard.partnerShareAria",
                "Cơ cấu doanh số theo đối tác",
              )}
            />
          )}
        </V2Panel>
      </div>
      <V2Panel
        title={t("v2.invoices.dashboard.vatTrendTitle", "VAT theo tháng")}
      >
        <V2BarChart
          labels={data.labels}
          series={data.vatSeries}
          formatValue={million}
          ariaLabel={t(
            "v2.invoices.dashboard.vatTrendAria",
            "VAT đầu vào và đầu ra theo tháng",
          )}
          height={200}
        />
      </V2Panel>
    </div>
  );
};
