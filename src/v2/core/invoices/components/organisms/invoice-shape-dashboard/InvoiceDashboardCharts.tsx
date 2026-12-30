import * as React from "react";
import {
  V2ComboChart,
  V2Panel,
  V2RankedBarList,
  clickedDatasetIndex,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import { shortV2Month } from "@/v2/shared/utils/v2Period";
import type { InvoiceOverviewDto } from "../../../domain/invoice.types";
import {
  DASHBOARD_DIRECTIONS,
  buildInvoiceMonthSeries,
  buildInvoicePartnerItems,
} from "../../../domain/rules/invoiceDashboard.logic";
import type { InvoiceShapeDashboardProps } from "./InvoiceShapeDashboard.type";

type InvoiceDashboardChartsProps = {
  data: InvoiceOverviewDto;
} & Pick<InvoiceShapeDashboardProps, "onOpenMonth" | "onOpenPartner">;

/** Bán/mua và VAT 12 tháng, khách hàng và nhà cung cấp lớn nhất trong kỳ. */
export const InvoiceDashboardCharts: React.FC<InvoiceDashboardChartsProps> = ({
  data,
  onOpenMonth,
  onOpenPartner,
}) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const d = (key: string) => t(`v2.invoices.dashboard.${key}`);
  const labels = data.months.map((m) => shortV2Month(m.month));
  const unnamed = d("partnerUnnamed");
  const empty = d("partnerEmpty");

  const chart = (field: "preVat" | "vat") => (
    <V2ComboChart
      labels={labels}
      series={buildInvoiceMonthSeries(
        data.months,
        field,
        field === "vat"
          ? { out: d("seriesVatOut"), in: d("seriesVatIn") }
          : { out: d("seriesOut"), in: d("seriesIn") },
        colors,
      )}
      formatValue={formatMillion}
      ariaLabel={field === "vat" ? d("vatTrendAria") : d("trendAria")}
      onBarClick={(index, _dataset, event) => {
        const month = data.months[index]?.month;
        const direction = DASHBOARD_DIRECTIONS[clickedDatasetIndex(event)];
        if (month && direction) onOpenMonth(direction, month);
      }}
    />
  );

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <V2Panel elevated title={d("trendTitle")}>
          {chart("preVat")}
        </V2Panel>
        <V2Panel elevated title={d("vatTrendTitle")}>
          {chart("vat")}
        </V2Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <V2Panel elevated title={d("customersTitle")}>
          <V2RankedBarList
            items={buildInvoicePartnerItems(
              data.customers,
              { unnamed, others: d("customersOthers") },
              (partner) => onOpenPartner("OUT", partner),
            )}
            color={colors.in}
            formatValue={formatMillion}
            ariaLabel={d("customersTitle")}
            emptyLabel={empty}
          />
        </V2Panel>
        <V2Panel elevated title={d("suppliersTitle")}>
          <V2RankedBarList
            items={buildInvoicePartnerItems(
              data.suppliers,
              { unnamed, others: d("suppliersOthers") },
              (partner) => onOpenPartner("IN", partner),
            )}
            color={colors.out}
            formatValue={formatMillion}
            ariaLabel={d("suppliersTitle")}
            emptyLabel={empty}
          />
        </V2Panel>
      </div>
    </>
  );
};
