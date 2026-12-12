import * as React from "react";
import { BankStatementExportDrawer } from "@/v2/modules/bank-statements";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowAccountRowsQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  buildCashflowExportBaseQuery,
  toExportAccounts,
} from "./CashflowExportDrawer.helper";

export interface CashflowExportDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Tài khoản/sổ quỹ đang lọc ở bảng. */
  accountId: string | null;
  /** Truy vấn hiện tại của bảng; đọc lúc bấm xuất. */
  getTableQuery: () => V2TableQuery | null;
  onClose: () => void;
}

/** Xuất Excel dòng tiền V2: bọc drawer xuất có sẵn, trỏ sang API `cashflow-vouchers-management`. */
export const CashflowExportDrawer: React.FC<CashflowExportDrawerProps> = ({
  open,
  sourceType,
  accountId,
  getTableQuery,
  onClose,
}) => {
  const accounts = useCashflowAccountRowsQuery(sourceType, open);
  const exportAccounts = React.useMemo(
    () => toExportAccounts(accounts.data ?? []),
    [accounts.data],
  );
  const buildBaseQuery = React.useCallback(
    () => buildCashflowExportBaseQuery(getTableQuery(), sourceType, accountId),
    [getTableQuery, sourceType, accountId],
  );

  return (
    <BankStatementExportDrawer
      open={open}
      onClose={onClose}
      type={sourceType === "BANK" ? "bank" : "cash"}
      accounts={exportAccounts}
      buildBaseQuery={buildBaseQuery}
      variant="cashflow"
    />
  );
};
CashflowExportDrawer.displayName = "CashflowExportDrawer";
