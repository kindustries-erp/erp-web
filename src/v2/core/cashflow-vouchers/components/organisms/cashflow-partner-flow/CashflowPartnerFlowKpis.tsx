import * as React from "react";
import { V2StatCard } from "@/v2/shared/components";
import { useV2PeriodTrend } from "@/v2/shared/hooks/useV2PeriodTrend";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import { unlinkedPercent } from "../../../domain/rules/cashflowOverview.rule";
import type { CashflowPartnerFlowPage } from "../../../domain/types/cashflowPartnerFlow.types";

export interface CashflowPartnerFlowKpisProps {
  data?: Pick<CashflowPartnerFlowPage, "summary" | "compare">;
  range: V2PeriodRange;
}

/** Bốn thẻ của cả kỳ, không đổi theo tìm kiếm và bộ lọc để luôn bằng tab Tổng quan. */
export const CashflowPartnerFlowKpis: React.FC<
  CashflowPartnerFlowKpisProps
> = ({ data, range }) => {
  const { t } = useV2Translation();
  const trend = useV2PeriodTrend(range);
  const p = (key: string) => t(`v2.cashflowVouchers.partnerFlow.${key}`);
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);
  const loading = !data;
  const summary = data?.summary ?? {
    partners: 0,
    cashIn: 0,
    cashOut: 0,
    unlinked: 0,
  };

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <V2StatCard
        loading={loading}
        label={p("partners")}
        value={summary.partners.toLocaleString("vi-VN")}
        trend={{ direction: "flat", label: p("partnersHint") }}
      />
      <V2StatCard
        loading={loading}
        label={p("unlinkedCard")}
        value={unlinkedPercent(summary)}
        unit={p("unlinkedUnit")}
        trend={{ direction: "flat", label: p("unlinkedHint") }}
      />
      <V2StatCard
        loading={loading}
        label={o("cashIn")}
        value={formatMillion(summary.cashIn)}
        unit={o("unit")}
        trend={trend(summary.cashIn, data?.compare?.cashIn)}
      />
      <V2StatCard
        loading={loading}
        label={o("cashOut")}
        value={formatMillion(summary.cashOut)}
        unit={o("unit")}
        trend={trend(summary.cashOut, data?.compare?.cashOut, {
          neutral: true,
        })}
      />
    </div>
  );
};
