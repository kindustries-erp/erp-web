import * as React from "react";
import {
  V2ComboChart,
  V2Panel,
  V2Skeleton,
  type V2ComboSeries,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  DEBT_AGING_HORIZONS,
  type DebtAnalytics,
} from "../../../domain/types/debtAnalytics.types";

export interface DebtAgingChartProps {
  timeHorizons?: DebtAnalytics["timeHorizons"];
  loading?: boolean;
  /** Nội dung dưới biểu đồ, ví dụ các thẻ mốc bấm được */
  children?: React.ReactNode;
  className?: string;
}

const HEIGHT = 200;

/** Phải thu và phải trả còn lại theo năm mốc tuổi nợ. Cột chỉ để xem: danh sách theo mốc chỉ có phiếu phải thu. */
export const DebtAgingChart: React.FC<DebtAgingChartProps> = ({
  timeHorizons,
  loading = false,
  children,
  className,
}) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const bar = (
    key: string,
    side: "receivable" | "payable",
    color: string,
  ): V2ComboSeries => ({
    key,
    type: "bar",
    label: t(`v2.debts.direction.${key}`),
    color,
    data: DEBT_AGING_HORIZONS.map((h) => timeHorizons?.[h]?.[side] ?? 0),
  });

  return (
    <V2Panel
      elevated
      title={t("v2.debts.overview.aging")}
      className={className}
    >
      <div data-testid="debt-aging-chart" className="flex flex-col gap-3">
        {loading || !timeHorizons ? (
          <V2Skeleton className="w-full" style={{ height: HEIGHT }} />
        ) : (
          <V2ComboChart
            labels={DEBT_AGING_HORIZONS.map((h) =>
              t(`v2.debts.horizonShort.${h}`),
            )}
            series={[
              bar("RECEIVABLE", "receivable", colors.in),
              bar("PAYABLE", "payable", colors.out),
            ]}
            height={HEIGHT}
            formatValue={formatMillion}
            tooltipFormatValue={formatAmount}
            ariaLabel={t("v2.debts.overview.aging")}
          />
        )}
        {children}
      </div>
    </V2Panel>
  );
};
