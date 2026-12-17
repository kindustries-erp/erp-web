import React from "react";
import { useTranslation } from "react-i18next";
import type { GaragePnlReportResponse } from "@/modules/garage/api/garageOpexApi";
import { PnlAmountCell } from "./PnlAmountCell";

interface PnlCogsOjSubRowProps {
  report: GaragePnlReportResponse;
  prevReport?: GaragePnlReportResponse;
  prev2Report?: GaragePnlReportResponse;
  isLoadingPrev: boolean;
  isLoadingPrev2: boolean;
}

const CELL =
  "py-1.5 px-4 text-right tabular-nums font-mono text-[11px] text-muted-foreground";

/** 2.1.1. Phần giá vốn trực tiếp phát sinh từ phiếu OJ, đã nằm trong dòng 2.1. */
export function PnlCogsOjSubRow({
  report,
  prevReport,
  prev2Report,
  isLoadingPrev,
  isLoadingPrev2,
}: PnlCogsOjSubRowProps) {
  const { t } = useTranslation("garage");
  return (
    <tr className="text-muted-foreground bg-slate-50/30 dark:bg-slate-800/10 hover:bg-muted/10 transition-colors border-b border-border/20">
      <td className="py-1.5 pl-14 pr-4">
        <span className="text-[11px] italic">
          {t("pnl.cogsOjSub", "2.1.1. Trong đó: Phát sinh liên quan OJ")}
        </span>
      </td>
      <PnlAmountCell
        amount={report.oj?.cogsDirect || 0}
        revenue={report.revenue}
        hideDelta
        hideRate
        tdClassName={CELL}
      />
      <PnlAmountCell
        amount={prevReport?.oj?.cogsDirect}
        revenue={prevReport?.revenue}
        isLoading={isLoadingPrev}
        hideDelta
        hideRate
        tdClassName={CELL}
      />
      <PnlAmountCell
        amount={prev2Report?.oj?.cogsDirect}
        revenue={prev2Report?.revenue}
        isLoading={isLoadingPrev2}
        hideDelta
        hideRate
        tdClassName={CELL}
      />
    </tr>
  );
}
