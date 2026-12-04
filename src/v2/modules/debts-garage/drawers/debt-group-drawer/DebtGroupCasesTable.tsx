import * as React from "react";
import {
  buildDebtCaseColumns,
  type DebtDirection,
  type DebtGroupCaseRow,
  type DebtGroupCasesResult,
} from "@/v2/core/debts";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "@/v2/shared/components";
import {
  V2StandardTable,
  createInitialQuery,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  V2RowActionGroup,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";

/** Khóa tổng của bảng phiếu (theo cột có `summary`); dùng cả cho query đầu tiên của drawer. */
export const DEBT_CASE_SUMMARY_KEYS = getV2SummaryKeys(
  buildDebtCaseColumns((key, fallback) => fallback ?? key, {
    direction: "RECEIVABLE",
  }),
);

export interface DebtGroupCasesTableProps {
  direction: DebtDirection;
  data?: DebtGroupCasesResult;
  loading: boolean;
  onQueryChange: (query: V2TableQuery) => void;
  rowActions?: (row: DebtGroupCaseRow) => V2RowActionGroup[];
}

/** Bảng phiếu của nhóm theo một chiều nợ (server: lọc, sắp, phân trang, dòng tổng). */
export const DebtGroupCasesTable: React.FC<DebtGroupCasesTableProps> = ({
  direction,
  data,
  loading,
  onQueryChange,
  rowActions,
}) => {
  const { t } = useV2Translation();
  const base = React.useMemo(
    () => buildDebtCaseColumns(t, { direction }),
    [direction, t],
  );
  const columns = React.useMemo(
    () => applyV2ColumnSummaries(base, data?.summaries),
    [base, data?.summaries],
  );

  return (
    <V2StandardTable<DebtGroupCaseRow>
      tableId={`debts-garage-group-cases-${direction.toLowerCase()}`}
      mode="server"
      columns={columns}
      items={data?.items ?? []}
      total={data?.total ?? 0}
      loading={loading}
      getRowKey={(row) => row.caseId ?? row.caseCode}
      initialQuery={createInitialQuery({ pageSize: 50 })}
      onQueryChange={(q) =>
        onQueryChange({ ...q, summaryKeys: DEBT_CASE_SUMMARY_KEYS })
      }
      rowActions={rowActions}
      enableColumnVisibility={false}
      emptyLabel={t("v2.debtsGarage.groupDrawer.noDebt")}
      toolbar={{ search: {} }}
    />
  );
};
