import * as React from "react";
import { V2ComboChart, V2LineChart, V2Panel } from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import { shortV2Month } from "@/v2/shared/utils/v2Period";
import { buildFlowMonthSeries } from "../../../domain/rules/cashflowOverview.rule";
import type { CashflowOverviewData } from "../../../domain/types/cashflowOverview.types";
import type { CashflowOverviewHandlers } from "./CashflowOverview.type";

type CashflowOverviewChartsProps = {
  data: CashflowOverviewData;
} & Pick<CashflowOverviewHandlers, "onOpenMonth">;

/** Tiền vào, tiền ra và số dư cuối tháng của 12 tháng gần nhất. */
export const CashflowOverviewCharts: React.FC<CashflowOverviewChartsProps> = ({
  data,
  onOpenMonth,
}) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);
  const labels = data.months.map((m) => shortV2Month(m.month));
  const balanceColors = React.useMemo(() => [colors.in], [colors.in]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <V2Panel elevated title={o("flowTitle")}>
        <V2ComboChart
          labels={labels}
          series={buildFlowMonthSeries(
            data.months,
            { in: o("cashIn"), out: o("cashOut") },
            colors,
          )}
          formatValue={formatMillion}
          ariaLabel={o("flowTitle")}
          onBarClick={(index) => {
            const month = data.months[index]?.month;
            if (month) onOpenMonth(month);
          }}
        />
      </V2Panel>
      <V2Panel elevated title={o("balanceTitle")}>
        <V2LineChart
          area
          labels={labels}
          series={[
            {
              key: "balance",
              label: o("balance"),
              data: data.months.map((m) => m.balance),
            },
          ]}
          colors={balanceColors}
          formatValue={formatMillion}
          ariaLabel={o("balanceTitle")}
        />
      </V2Panel>
    </div>
  );
};
