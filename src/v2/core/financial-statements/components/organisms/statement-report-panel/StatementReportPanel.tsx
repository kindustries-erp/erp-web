import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useStatementReportQuery } from "../../../api/queries/useFinancialStatementsQuery";
import { statementDiffOf } from "../../../domain/financialStatements.format";
import { ReportStatus } from "../report-status";
import { StatementFilterBar } from "../statement-filter-bar";
import { StatementMonthTable } from "../statement-month-table";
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
  const empty = !rows.some((r) => r.kind === "line" && r.total !== 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {data && (
          <V2Text weight="semibold">
            {t("v2.financialStatements.form", { form: data.form })}
          </V2Text>
        )}
        <StatementFilterBar
          value={filter}
          onChange={onFilterChange}
          showRegime
          appliedRegime={data?.regime}
        />
      </div>
      <ReportStatus
        isError={query.isError}
        isLoading={query.isLoading}
        balanced={isB01 && data ? !statementDiffOf(rows) : undefined}
        unbalancedKey="b01Unbalanced"
        empty={data ? empty : false}
        notes={data?.notes}
      />
      {data && <StatementMonthTable rows={rows} balanceSheet={isB01} />}
    </div>
  );
}
