import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useStatementReportQuery } from "../../../api/queries/useFinancialStatementsQuery";
import { statementDiffOf } from "../../../domain/financialStatements.format";
import { ReportStatus } from "../report-status";
import { StatementMonthTable } from "../statement-month-table";
import { StatementToolbar } from "../statement-toolbar";
import type { StatementPanelProps } from "../trial-balance-panel";

export interface StatementReportPanelProps extends StatementPanelProps {
  form: "b01" | "b02";
}

/** Tab B02 (kết quả kinh doanh) hoặc B01 (cân đối kế toán) theo tháng. */
export function StatementReportPanel({
  form,
  filter,
  onFilterChange,
}: StatementReportPanelProps) {
  const { t } = useV2Translation();
  const scope = { book: filter.book, includePending: filter.includePending };
  const query = useStatementReportQuery(
    form,
    scope,
    filter.year,
    filter.regime,
  );
  const data = query.data;
  const rows = data?.rows ?? [];
  const isB01 = form === "b01";
  const balanced = isB01 && data ? !statementDiffOf(rows) : undefined;
  const empty = !rows.some((r) => r.kind === "line" && r.total !== 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
      <StatementToolbar
        value={filter}
        onChange={onFilterChange}
        showRegime
        appliedRegime={data?.regime}
        formCode={data?.form}
        balanced={balanced && !empty}
        notes={data?.notes.map((n) => t(`v2.financialStatements.notes.${n}`))}
      />
      <ReportStatus
        isError={query.isError}
        isLoading={query.isLoading}
        balanced={balanced}
        unbalancedKey="b01Unbalanced"
        empty={data ? empty : false}
      />
      {data && <StatementMonthTable rows={rows} balanceSheet={isB01} />}
    </div>
  );
}
