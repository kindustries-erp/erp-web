import * as React from "react";
import {
  buildDebtCaseColumns,
  type DebtDirection,
  type DebtGroupBy,
  type DebtGroupCaseRow,
  type DebtGroupCasesResult,
} from "@/v2/core/debts";
import { useCanReadDebtInvoices } from "../../hooks/useCanReadDebtInvoices";
import { DebtGroupPaymentDetails } from "../../components/debt-group-payment-details";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
  type V2FilterGroup,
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

/**
 * Khóa tổng của bảng phiếu theo chiều (theo cột có `summary`); dùng cả cho query đầu tiên của drawer.
 * Luôn hỏi tổng hóa đơn: thiếu quyền thì API trả rỗng và cột không hiện.
 */
export const debtCaseSummaryKeys = (direction: DebtDirection) =>
  getV2SummaryKeys(
    buildDebtCaseColumns((key, fallback) => fallback ?? key, {
      direction,
      withInvoices: true,
    }),
  );

export interface DebtGroupCasesTableProps {
  direction: DebtDirection;
  data?: DebtGroupCasesResult;
  loading: boolean;
  onQueryChange: (query: V2TableQuery) => void;
  rowActions?: (row: DebtGroupCaseRow) => V2RowActionGroup[];
  /** Nhóm đang xem, để popup ô theo bên tải phiếu thu/chi của phiếu DV. */
  group?: { groupBy: DebtGroupBy; groupKey: string };
  /** Bộ lọc nhanh "Còn nợ | Tất cả" (drawer theo tháng). */
  filterGroup?: V2FilterGroup;
}

/**
 * Nhóm để tải phiếu thu/chi của một phiếu DV. API trả tối đa 200 dòng mỗi nhóm nên theo tháng (nhiều xe)
 * thì tải theo xe của phiếu; phiếu không biển số có khóa riêng `case:<id>`.
 */
const allocationGroup = (
  group: { groupBy: DebtGroupBy; groupKey: string },
  row: DebtGroupCaseRow,
): { groupBy: DebtGroupBy; groupKey: string } =>
  group.groupBy === "month"
    ? {
        groupBy: "vehicle",
        groupKey: row.licensePlate || `case:${row.caseId}`,
      }
    : group;

/** Bảng phiếu của nhóm theo một chiều nợ (server: lọc, sắp, phân trang, dòng tổng). */
export const DebtGroupCasesTable: React.FC<DebtGroupCasesTableProps> = ({
  direction,
  data,
  loading,
  onQueryChange,
  rowActions,
  group,
  filterGroup,
}) => {
  const { t } = useV2Translation();
  const withInvoices = useCanReadDebtInvoices();
  const base = React.useMemo(
    () =>
      buildDebtCaseColumns(t, {
        direction,
        withInvoices,
        renderPaymentDetails: group
          ? (row, party) => (
              <DebtGroupPaymentDetails
                direction={direction}
                {...allocationGroup(group, row)}
                party={party}
                caseId={row.caseId}
              />
            )
          : undefined,
      }),
    [direction, group, t, withInvoices],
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
        onQueryChange({ ...q, summaryKeys: debtCaseSummaryKeys(direction) })
      }
      rowActions={rowActions}
      enableColumnVisibility={false}
      emptyLabel={t("v2.debtsGarage.groupDrawer.noDebt")}
      toolbar={{ search: {}, filterGroup }}
    />
  );
};
