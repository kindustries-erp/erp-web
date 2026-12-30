import * as React from "react";
import { V2StatCard } from "@/v2/shared/components";
import { useV2PeriodTrend } from "@/v2/shared/hooks/useV2PeriodTrend";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatMillion,
  formatSignedMillion,
} from "@/v2/shared/utils/v2Million";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import type { CashflowOverviewData } from "../../../domain/types/cashflowOverview.types";

export interface CashflowOverviewKpisProps {
  data: CashflowOverviewData;
  range: V2PeriodRange;
}

/** Bốn thẻ của kỳ: số dư, tiền vào, tiền ra, chênh lệch. */
export const CashflowOverviewKpis: React.FC<CashflowOverviewKpisProps> = ({
  data,
  range,
}) => {
  const { t } = useV2Translation();
  const trend = useV2PeriodTrend(range);
  const o = (key: string, options?: Record<string, string>) =>
    t(`v2.cashflowVouchers.overview.${key}`, options);
  const { totals, compare } = data;

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <V2StatCard
        elevated
        label={o("closingBalance")}
        value={formatMillion(data.closingBalance)}
        unit={o("unit")}
        trend={{
          direction: "flat",
          label: o("openingBalance", {
            value: formatMillion(data.openingBalance),
          }),
        }}
      />
      <V2StatCard
        elevated
        label={o("cashIn")}
        value={formatMillion(totals.cashIn)}
        unit={o("unit")}
        trend={trend(totals.cashIn, compare?.cashIn)}
      />
      <V2StatCard
        elevated
        label={o("cashOut")}
        value={formatMillion(totals.cashOut)}
        unit={o("unit")}
        trend={trend(totals.cashOut, compare?.cashOut, { neutral: true })}
      />
      <V2StatCard
        elevated
        label={o("net")}
        value={formatSignedMillion(totals.cashIn - totals.cashOut)}
        unit={o("unit")}
        trend={{ direction: "flat", label: o("netHint") }}
      />
    </div>
  );
};
