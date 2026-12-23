import * as React from "react";
import { V2ReportMatrixTable } from "@/v2/shared/components/organisms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowB03Row } from "../../../domain/types/cashflowB03.types";
import { formatB03Amount } from "./cashflowB03Format";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const isCode = (code: string) => /^\d+$/.test(code);

export interface CashflowB03ReportTableProps {
  rows: CashflowB03Row[];
}

/** Bảng chỉ tiêu × 12 tháng của B03, dựng trên `V2ReportMatrixTable`. */
export const CashflowB03ReportTable: React.FC<CashflowB03ReportTableProps> = ({
  rows,
}) => {
  const { t } = useV2Translation();
  const b = (key: string) => t(`v2.cashflowVouchers.b03.${key}`);
  return (
    <V2ReportMatrixTable
      rows={rows.map((row) => ({
        key: row.code,
        code: isCode(row.code) ? row.code : undefined,
        label: t(`v2.cashflowVouchers.b03.lines.${row.code}`, row.label),
        tone: row.kind === "balance" ? "total" : row.kind,
        values: row.months,
        trailing: row.total,
      }))}
      itemHeader={b("item")}
      codeHeader={b("code")}
      periodHeaders={MONTHS.map((m) => `${b("month")}${m}`)}
      trailingHeader={b("total")}
      formatValue={(v) => formatB03Amount(v ?? 0)}
      rowTestId={(row) => `b03-row-${row.key}`}
    />
  );
};
CashflowB03ReportTable.displayName = "CashflowB03ReportTable";
