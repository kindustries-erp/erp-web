import * as React from "react";
import type { GarageCaseVoucherContext } from "@/v2/core/cases-garage";
import type { DebtDirection, DebtGroupCaseRow } from "@/v2/core/debts";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useDebtGroupCasesQuery } from "../../api";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";
import { DEBT_CASE_SUMMARY_KEYS } from "./DebtGroupCasesTable";

export type DebtGroupDrawerTab = DebtDirection | "related";

/** Phiếu đang tạo phiếu thu (mở modal). */
export interface DebtVoucherTarget {
  caseId: string;
  context: GarageCaseVoucherContext;
}

/** Thu được khi phiếu gắn vụ việc và còn nợ; số điền sẵn là phần khách (không có thì cả phiếu). */
export function toDebtVoucherTarget(
  row: DebtGroupCaseRow,
): DebtVoucherTarget | null {
  if (!row.caseId || row.balanceAmount <= 0) return null;
  return {
    caseId: row.caseId,
    context: {
      caseCode: row.caseCode,
      licensePlate: row.licensePlate,
      customerName: row.customerName,
      outstanding:
        row.customerBalance > 0 ? row.customerBalance : row.balanceAmount,
    },
  };
}

/** Query đầu tiên của bảng phiếu trong drawer (story nạp cache theo khóa này). */
export const debtGroupInitialQuery = (): V2TableQuery => ({
  ...createInitialQuery({ pageSize: 50 }),
  summaryKeys: DEBT_CASE_SUMMARY_KEYS,
});
const initialQueries = (): Record<DebtDirection, V2TableQuery> => ({
  RECEIVABLE: debtGroupInitialQuery(),
  PAYABLE: debtGroupInitialQuery(),
});

/**
 * Drawer một nhóm (mặc định một xe): tải cả phải thu và phải trả của cùng `groupKey`.
 * Chiều không có nợ trả rỗng (`extra = null`). Mở từ dòng phải trả thì vào tab Phải trả.
 */
export function useDebtGroupDrawer(group: SelectedDebtGroup | null) {
  const { t } = useV2Translation();
  const [tab, setTab] = React.useState<DebtGroupDrawerTab>("RECEIVABLE");
  const [queries, setQueries] = React.useState(initialQueries);
  const groupKey = group?.groupKey ?? null;
  const [voucher, setVoucher] = React.useState<DebtVoucherTarget | null>(null);
  const canCreateVoucher = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });

  React.useEffect(() => {
    if (!group) return;
    setTab(group.direction);
    setQueries(initialQueries());
    setVoucher(null);
  }, [group]);

  const filter = { groupBy: group?.groupBy ?? "vehicle" } as const;
  const receivable = useDebtGroupCasesQuery(
    "RECEIVABLE",
    groupKey,
    queries.RECEIVABLE,
    filter,
  );
  const payable = useDebtGroupCasesQuery(
    "PAYABLE",
    groupKey,
    queries.PAYABLE,
    filter,
  );

  const setQuery = React.useCallback(
    (direction: DebtDirection) => (query: V2TableQuery) =>
      setQueries((prev) => ({ ...prev, [direction]: query })),
    [],
  );

  const rec = receivable.data?.extra?.group;
  const pay = payable.data?.extra?.group;
  return {
    t,
    tab,
    setTab,
    voucher,
    setVoucher,
    canCreateVoucher,
    setQuery,
    receivable,
    payable,
    totals: {
      receivable: rec?.balanceAmount ?? 0,
      payable: pay?.balanceAmount ?? 0,
      net: (rec?.balanceAmount ?? 0) - (pay?.balanceAmount ?? 0),
    },
    loading: receivable.isLoading || payable.isLoading,
    isError: receivable.isError || payable.isError,
  };
}

export type DebtGroupDrawerState = ReturnType<typeof useDebtGroupDrawer>;
