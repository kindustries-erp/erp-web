import React from "react";
import { useTranslation } from "react-i18next";
import type { GaragePnlReportResponse } from "@/modules/garage/api/garageOpexApi";
import { PnlAmountCell } from "./PnlAmountCell";

interface PnlCogsGeneralCommissionRowProps {
  report: GaragePnlReportResponse;
  prevReport?: GaragePnlReportResponse;
  prev2Report?: GaragePnlReportResponse;
  isLoadingPrev: boolean;
  isLoadingPrev2: boolean;
  isOjOnly: boolean;
}

/** "Trong đó: HH chung": đã nằm trong giá vốn dòng 2.1, không cộng thêm vào tổng. */
export function PnlCogsGeneralCommissionRow({
  report,
  prevReport,
  prev2Report,
  isLoadingPrev,
  isLoadingPrev2,
  isOjOnly,
}: PnlCogsGeneralCommissionRowProps) {
  const { t } = useTranslation("garage");
  const amountOf = (source?: GaragePnlReportResponse) =>
    isOjOnly
      ? source?.oj?.cogsGeneralCommission
      : source?.cogsGeneralCommission;
  const [amount0, amount1, amount2] = [report, prevReport, prev2Report].map(
    amountOf,
  );
  if (!amount0 && !amount1 && !amount2) return null;

  const cellClass =
    "py-1.5 px-4 text-right tabular-nums font-mono text-[11px] text-muted-foreground";

  return (
    <tr className="text-muted-foreground bg-slate-50/30 dark:bg-slate-800/10 hover:bg-muted/10 transition-colors border-b border-border/20">
      <td className="py-1.5 pl-14 pr-4">
        <span className="text-[11px] italic">
          {t("pnl.cogsGeneralCommission", "2.1.2. Trong đó: HH chung (KGara)")}
        </span>
      </td>
      <PnlAmountCell
        amount={amount0 || 0}
        hideDelta
        hideRate
        tdClassName={cellClass}
      />
      <PnlAmountCell
        amount={amount1}
        isLoading={isLoadingPrev}
        hideDelta
        hideRate
        tdClassName={cellClass}
      />
      <PnlAmountCell
        amount={amount2}
        isLoading={isLoadingPrev2}
        hideDelta
        hideRate
        tdClassName={cellClass}
      />
    </tr>
  );
}
