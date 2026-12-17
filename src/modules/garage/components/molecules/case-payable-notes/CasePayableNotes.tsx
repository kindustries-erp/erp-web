import React from "react";
import { useTranslation } from "react-i18next";
import { money } from "@/shared/utils/format";
import type { PayableAdjustment } from "../../../utils/garageCasePayable";

/** Giải thích số "đã chi" và "phải trả" của thẻ công nợ phải chi. */
export function CasePayableNotes({
  adjustment,
}: {
  adjustment: PayableAdjustment;
}) {
  const { t } = useTranslation("garage");
  const lines = [
    {
      key: "cases.financials.commissionPaid",
      fallback: "Hoa hồng đã trả (đã tính vào đã chi)",
      amount: adjustment.commissionPaid,
    },
    {
      key: "cases.financials.supplierExcessRow",
      fallback: "Chi vượt phần NCC (không tính vào đã chi)",
      amount: adjustment.supplierExcess,
    },
    {
      key: "cases.financials.generalCommissionRow",
      fallback: "HH chung (trong chi phí, chưa vào phải trả)",
      amount: adjustment.generalCommission,
    },
  ].filter((line) => (line.amount || 0) > 0);

  if (lines.length === 0) return null;

  return (
    <ul className="space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
      {lines.map((line) => (
        <li key={line.key} className="flex items-center justify-between gap-2">
          <span>{t(line.key, line.fallback)}</span>
          <span className="font-mono tabular-nums">
            {money(line.amount || 0)}
          </span>
        </li>
      ))}
    </ul>
  );
}
