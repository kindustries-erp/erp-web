import React from "react";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../../GarageCasePreview.helper";
import type { QuoteDocumentCostSummaryProps } from "./QuoteDocumentCostSummary.type";

export function QuoteDocumentCostSummary({
  costBreakdown,
  partsTotalCost = 0,
  totalCost = 0,
  grossProfit = 0,
  grossMargin = 0,
}: QuoteDocumentCostSummaryProps) {
  const { t } = useTranslation(["garage", "common"]);

  const partCost = costBreakdown?.inventoryPartCost ?? partsTotalCost;
  const outsourceCost = costBreakdown?.outsourceCost ?? 0;
  const commissionCost = costBreakdown?.commissionCost ?? 0;
  const discountCost = costBreakdown?.discountCost ?? 0;
  const generalCommissionCost = costBreakdown?.generalCommissionCost ?? 0;
  const finalTotalCost = costBreakdown?.totalCost ?? totalCost;

  if (finalTotalCost <= 0 && partCost <= 0) {
    return null;
  }

  const gridColsClass = "grid-cols-2 md:grid-cols-4";

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-3 text-xs">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {t(
            "cases.quotePreview.costStructureTitle",
            "Cơ cấu chi phí vụ việc (Sổ chi phí)",
          )}
        </span>
        {grossProfit !== 0 && (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            {t("cases.quotePreview.caseProfitBadge", "Lãi gộp:")}{" "}
            {formatNumber(grossProfit)} ({grossMargin.toFixed(1)}%)
          </span>
        )}
      </div>

      <div
        className={`grid ${gridColsClass} gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800/60`}
      >
        <div className="bg-white dark:bg-slate-800/60 p-2 rounded border border-slate-200/60 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 uppercase">
            {t("cases.quotePreview.tk1541", "1. Phụ tùng kho (1541)")}
          </div>
          <div className="font-semibold tabular-nums text-slate-800 dark:text-slate-200 mt-0.5">
            {formatNumber(partCost)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800/60 p-2 rounded border border-slate-200/60 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 uppercase">
            {t("cases.quotePreview.tk1542", "2. Mua ngoài/DV (1542)")}
          </div>
          <div className="font-semibold tabular-nums text-slate-800 dark:text-slate-200 mt-0.5">
            {formatNumber(outsourceCost)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800/60 p-2 rounded border border-slate-200/60 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 uppercase">
            {t("cases.quotePreview.tk1543", "3. Hoa hồng/Khác (1543)")}
          </div>
          <div className="font-semibold tabular-nums text-slate-800 dark:text-slate-200 mt-0.5">
            {formatNumber(commissionCost)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800/60 p-2 rounded border border-slate-200/60 dark:border-slate-700/50">
          <div className="text-[10px] text-slate-500 uppercase font-medium text-slate-700 dark:text-slate-300">
            {t("cases.quotePreview.totalCostSummary", "Tổng chi phí")}
          </div>
          <div className="font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
            {formatNumber(finalTotalCost)}
          </div>
        </div>
      </div>
      {generalCommissionCost > 0 && (
        <div
          data-testid="cost-summary-general-commission"
          className="mt-2 flex items-center justify-between rounded border border-dashed border-slate-300 dark:border-slate-700 px-2 py-1.5"
        >
          <span className="text-[10px] uppercase font-medium text-slate-500">
            {t(
              "cases.quotePreview.generalCommissionCost",
              "HH chung (đã gồm trong tổng chi phí)",
            )}
          </span>
          <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-300">
            {formatNumber(generalCommissionCost)}
          </span>
        </div>
      )}
      {discountCost > 0 && (
        <div
          data-testid="cost-summary-discount"
          className="mt-2 flex items-center justify-between rounded border border-dashed border-rose-200 dark:border-rose-900/50 px-2 py-1.5"
        >
          <span className="text-[10px] uppercase font-medium text-rose-500">
            {t(
              "cases.quotePreview.tk521",
              "Chiết khấu (giảm trừ doanh thu, TK 521)",
            )}
          </span>
          <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">
            {formatNumber(discountCost)}
          </span>
        </div>
      )}
    </div>
  );
}
