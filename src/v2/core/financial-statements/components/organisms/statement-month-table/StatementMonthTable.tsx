import * as React from "react";
import { V2ReportMatrixTable } from "@/v2/shared/components/organisms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatStatementAmount } from "../../../domain/financialStatements.format";
import type { StatementRow } from "../../../domain/financialStatements.types";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const isCode = (code: string) => /^\d+$/.test(code);

export interface StatementMonthTableProps {
  rows: StatementRow[];
  /** B01: thêm cột đầu năm; cột cuối là cuối năm thay vì cả năm. */
  balanceSheet?: boolean;
}

/** Bảng chỉ tiêu × 12 tháng của B02 và B01, dựng trên `V2ReportMatrixTable`. */
export const StatementMonthTable: React.FC<StatementMonthTableProps> = ({
  rows,
  balanceSheet = false,
}) => {
  const { t } = useV2Translation();
  const c = (key: string) => t(`v2.financialStatements.table.${key}`);
  return (
    <V2ReportMatrixTable
      rows={rows.map((row) => ({
        key: row.code,
        code: isCode(row.code) ? row.code : undefined,
        label: row.label,
        level: row.level,
        tone: row.kind,
        leading: row.opening,
        values: row.months,
        trailing: row.total,
      }))}
      itemHeader={c("item")}
      codeHeader={c("code")}
      periodHeaders={MONTHS.map((m) => `${c("month")}${m}`)}
      leadingHeader={balanceSheet ? c("opening") : undefined}
      trailingHeader={balanceSheet ? c("closing") : c("total")}
      formatValue={(v) => formatStatementAmount(v ?? undefined)}
      rowTestId={(row) => `statement-row-${row.key}`}
    />
  );
};
StatementMonthTable.displayName = "StatementMonthTable";
