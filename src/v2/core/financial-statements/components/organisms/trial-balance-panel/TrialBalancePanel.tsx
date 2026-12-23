import { useTrialBalanceQuery } from "../../../api/queries/useFinancialStatementsQuery";
import { periodRange } from "../../../domain/financialStatements.format";
import { ReportStatus } from "../report-status";
import {
  StatementFilterBar,
  type StatementFilterValue,
} from "../statement-filter-bar";
import { TrialBalanceTable } from "../trial-balance-table";

export interface StatementPanelProps {
  filter: StatementFilterValue;
  onFilterChange: (next: StatementFilterValue) => void;
}

/** Tab cân đối số phát sinh: theo năm hoặc một tháng, mở được TK con. */
export function TrialBalancePanel({
  filter,
  onFilterChange,
}: StatementPanelProps) {
  const { dateFrom, dateTo } = periodRange(filter.year, filter.month);
  const scope = { book: filter.book, includePending: filter.includePending };
  const query = useTrialBalanceQuery(scope, dateFrom, dateTo);
  const data = query.data;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
      <StatementFilterBar value={filter} onChange={onFilterChange} showMonth />
      <ReportStatus
        isError={query.isError}
        isLoading={query.isLoading}
        balanced={data?.balanced}
        empty={data ? data.lines.length === 0 : false}
        notes={data?.notes}
      />
      {data && data.lines.length > 0 && <TrialBalanceTable data={data} />}
    </div>
  );
}
