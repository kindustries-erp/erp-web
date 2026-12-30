import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useTrialBalanceQuery } from "../../../api/queries/useFinancialStatementsQuery";
import { periodRange } from "../../../domain/financialStatements.format";
import { ReportStatus } from "../report-status";
import type { StatementFilterValue } from "../statement-filter-bar";
import { StatementToolbar } from "../statement-toolbar";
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
  const { t } = useV2Translation();
  const { dateFrom, dateTo } = periodRange(filter.year, filter.month);
  const scope = { book: filter.book, includePending: filter.includePending };
  const query = useTrialBalanceQuery(scope, dateFrom, dateTo);
  const data = query.data;
  const empty = data ? data.lines.length === 0 : false;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
      <StatementToolbar
        value={filter}
        onChange={onFilterChange}
        showMonth
        balanced={data?.balanced && !empty}
        notes={data?.notes.map((n) => t(`v2.financialStatements.notes.${n}`))}
      />
      <ReportStatus
        isError={query.isError}
        isLoading={query.isLoading}
        balanced={data?.balanced}
        empty={empty}
      />
      {data && !empty && <TrialBalanceTable data={data} />}
    </div>
  );
}
