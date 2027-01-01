import * as React from "react";
import { V2StatCard } from "@/v2/shared/components";
import { useV2PeriodTrend } from "@/v2/shared/hooks/useV2PeriodTrend";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import type { InvoiceOverviewDto } from "../../../domain/invoice.types";
import { toInvoiceKpis } from "../../../domain/rules/invoiceDashboard.logic";

export interface InvoiceDashboardKpisProps {
  data: Pick<InvoiceOverviewDto, "totals" | "compare">;
  range: V2PeriodRange;
}

/** Bốn thẻ của kỳ, ba thẻ đầu so với kỳ trước; mua vào tăng không coi là xấu nên để màu trung tính. */
export const InvoiceDashboardKpis: React.FC<InvoiceDashboardKpisProps> = ({
  data,
  range,
}) => {
  const { t } = useV2Translation();
  const trend = useV2PeriodTrend(range);
  const kpis = toInvoiceKpis(data.totals);
  const before = data.compare ? toInvoiceKpis(data.compare) : null;
  const unit = t("v2.invoices.dashboard.millionUnit");

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <V2StatCard
        elevated
        label={t("v2.invoices.dashboard.kpiSales")}
        value={formatMillion(kpis.sales)}
        unit={unit}
        trend={trend(kpis.sales, before?.sales)}
      />
      <V2StatCard
        elevated
        label={t("v2.invoices.dashboard.kpiPurchases")}
        value={formatMillion(kpis.purchases)}
        unit={unit}
        trend={trend(kpis.purchases, before?.purchases, { neutral: true })}
      />
      <V2StatCard
        elevated
        label={t("v2.invoices.dashboard.kpiMargin")}
        value={formatMillion(kpis.margin)}
        unit={unit}
        trend={trend(kpis.margin, before?.margin)}
      />
      <V2StatCard
        elevated
        label={t("v2.invoices.dashboard.kpiVatNet")}
        value={formatMillion(kpis.vatNet)}
        unit={unit}
        trend={{
          direction: "flat",
          label: t("v2.invoices.dashboard.vatParts", {
            out: formatMillion(kpis.vatOut),
            in: formatMillion(kpis.vatIn),
          }),
        }}
      />
    </div>
  );
};
