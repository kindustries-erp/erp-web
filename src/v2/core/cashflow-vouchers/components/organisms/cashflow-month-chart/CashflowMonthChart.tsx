import * as React from "react";
import {
  V2ComboChart,
  V2Panel,
  V2Skeleton,
  V2Text,
  type V2ComboSeries,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import { shortV2Month } from "@/v2/shared/utils/v2Period";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { buildFlowMonthSeries } from "../../../domain/rules/cashflowOverview.rule";
import type { CashflowMonthFlow } from "../../../domain/types/cashflowOverview.types";

export interface CashflowMonthChartProps {
  /** Cũ trước, mới sau; `month` dạng `yyyy-MM` */
  months?: CashflowMonthFlow[];
  loading?: boolean;
  onSelectMonth?: (month: string) => void;
  className?: string;
}

const HEIGHT = 260;

/** Cột tiền vào, tiền ra và đường dòng tiền ròng theo tháng; bấm một tháng để xem phiếu. */
export const CashflowMonthChart: React.FC<CashflowMonthChartProps> = ({
  months = [],
  loading = false,
  onSelectMonth,
  className,
}) => {
  const { t } = useV2Translation();
  const theme = useV2ChartTheme();
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);
  const series: V2ComboSeries[] = [
    ...buildFlowMonthSeries(
      months,
      { in: o("cashIn"), out: o("cashOut") },
      v2FlowColors(theme.mode),
    ),
    {
      key: "NET",
      type: "line",
      label: o("flowNet"),
      color: theme.textPrimary,
      borderWidth: 2,
      tension: 0,
      data: months.map((m) => m.cashIn - m.cashOut),
    },
  ];

  return (
    <div data-testid="cashflow-month-chart" className={className}>
      <V2Panel elevated title={o("flowTitle")}>
        {loading ? (
          <V2Skeleton className="w-full" style={{ height: HEIGHT }} />
        ) : (
          <V2ComboChart
            labels={months.map((m) => shortV2Month(m.month))}
            series={series}
            height={HEIGHT}
            formatValue={formatMillion}
            tooltipFormatValue={formatAmount}
            ariaLabel={o("flowTitle")}
            onBarClick={(index) => {
              const month = months[index]?.month;
              if (month) onSelectMonth?.(month);
            }}
          />
        )}
        <V2Text as="p" variant="caption" color="muted" className="mt-2">
          {o("flowNote")}
        </V2Text>
      </V2Panel>
    </div>
  );
};
