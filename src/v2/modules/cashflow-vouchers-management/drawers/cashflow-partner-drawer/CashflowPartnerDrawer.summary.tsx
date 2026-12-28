import * as React from "react";
import {
  buildFlowMonthSeries,
  formatSignedAmount,
  type CashflowPartnerFlowDetail,
} from "@/v2/core/cashflow-vouchers";
import {
  V2ComboChart,
  V2Panel,
  V2StatCard,
  V2Text,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatMillion } from "@/v2/shared/utils/v2Million";
import { shortV2Month } from "@/v2/shared/utils/v2Period";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";

export interface CashflowPartnerSummaryProps {
  detail: CashflowPartnerFlowDetail;
  onSelectMonth: (month: string) => void;
}

/** Thu, chi, chênh lệch trong kỳ; biểu đồ 12 tháng và các số tài khoản đã dùng. */
export const CashflowPartnerSummary: React.FC<CashflowPartnerSummaryProps> = ({
  detail,
  onSelectMonth,
}) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const p = (key: string) => t(`v2.cashflowVouchers.partnerFlow.${key}`);
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <V2StatCard label={o("cashIn")} value={formatAmount(detail.cashIn)} />
        <V2StatCard label={o("cashOut")} value={formatAmount(detail.cashOut)} />
        <V2StatCard
          label={p("net")}
          value={detail.net === 0 ? "0" : formatSignedAmount(detail.net)}
        />
      </div>
      <V2Panel title={`${p("monthsTitle")} (${o("unit")})`}>
        <V2ComboChart
          labels={detail.months.map((m) => shortV2Month(m.month))}
          series={buildFlowMonthSeries(
            detail.months,
            { in: o("cashIn"), out: o("cashOut") },
            colors,
          )}
          formatValue={formatMillion}
          ariaLabel={p("monthsTitle")}
          onBarClick={(index) => {
            const month = detail.months[index]?.month;
            if (month) onSelectMonth(month);
          }}
        />
        <V2Text as="p" variant="caption" color="muted" className="mt-2">
          {p("monthsHint")}
        </V2Text>
      </V2Panel>
      {detail.accounts.length > 0 && (
        <V2Panel title={p("accountsTitle")}>
          <ul className="flex flex-col divide-y divide-border">
            {detail.accounts.map(({ account, bank, count }) => (
              <li
                key={`${bank}-${account}`}
                className="flex flex-wrap justify-between gap-x-4 py-2"
              >
                <V2Text as="span" className="tabular-nums">
                  {[account, bank].filter(Boolean).join(" · ")}
                </V2Text>
                <V2Text as="span" color="muted">
                  {t("v2.cashflowVouchers.partnerFlow.accountCount", {
                    count,
                  })}
                </V2Text>
              </li>
            ))}
          </ul>
        </V2Panel>
      )}
    </>
  );
};
