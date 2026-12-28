import * as React from "react";
import type {
  DebtDirection,
  DebtGroupCaseRow,
  DebtListScope,
} from "@/v2/core/debts";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useDebtGroupCasesQuery } from "../../api";
import type { GarageCashflowDrawerState } from "@/v2/modules/cashflow-vouchers-garage";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";
import { debtCaseSummaryKeys } from "./DebtGroupCasesTable";
import {
  voucherDrawerStateFromCase,
  type DebtVoucherType,
} from "./debtGroupVoucherDrawer.helper";

export type DebtGroupDrawerTab = DebtDirection | "related";

/** Query đầu tiên của bảng phiếu trong drawer (story nạp cache theo khóa này). */
export const debtGroupInitialQuery = (
  direction: DebtDirection = "RECEIVABLE",
): V2TableQuery => ({
  ...createInitialQuery({ pageSize: 50 }),
  summaryKeys: debtCaseSummaryKeys(direction),
});
const initialQueries = (): Record<DebtDirection, V2TableQuery> => ({
  RECEIVABLE: debtGroupInitialQuery("RECEIVABLE"),
  PAYABLE: debtGroupInitialQuery("PAYABLE"),
});

/**
 * Drawer một nhóm (mặc định một xe): tải cả phải thu và phải trả của cùng `groupKey`.
 * Nhóm theo tháng chỉ có phải thu, mặc định chỉ hiện phiếu chưa thanh toán (đổi được sang Tất cả).
 * Chiều không có nợ trả rỗng (`extra = null`). Mở từ dòng phải trả thì vào tab Phải trả.
 */
export function useDebtGroupDrawer(
  group: SelectedDebtGroup | null,
  onOpenVoucher: (state: GarageCashflowDrawerState) => void,
) {
  const { t } = useV2Translation();
  const [tab, setTab] = React.useState<DebtGroupDrawerTab>("RECEIVABLE");
  const [queries, setQueries] = React.useState(initialQueries);
  const [scope, setScopeState] = React.useState<DebtListScope>("outstanding");
  const groupKey = group?.groupKey ?? null;
  const isMonth = group?.groupBy === "month";
  const canCreateVoucher = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });

  React.useEffect(() => {
    if (!group) return;
    setTab(group.direction);
    setQueries(initialQueries());
    setScopeState("outstanding");
  }, [group]);

  /** Đổi phạm vi phiếu thì về trang 1 (bảng dựng lại theo `scope`). */
  const setScope = React.useCallback((next: DebtListScope) => {
    setScopeState(next);
    setQueries(initialQueries());
  }, []);

  const filter = {
    groupBy: group?.groupBy ?? "vehicle",
    ...(isMonth ? { scope } : {}),
  } as const;
  const receivable = useDebtGroupCasesQuery(
    "RECEIVABLE",
    groupKey,
    queries.RECEIVABLE,
    filter,
  );
  const payable = useDebtGroupCasesQuery(
    "PAYABLE",
    isMonth ? null : groupKey,
    queries.PAYABLE,
    filter,
  );

  /** Mở drawer phiếu thu chi từ một phiếu DV của nhóm; drawer nhóm được đóng ở trang. */
  const openVoucher = React.useCallback(
    (type: DebtVoucherType, row: DebtGroupCaseRow) => {
      const next = voucherDrawerStateFromCase(type, row);
      if (next) onOpenVoucher(next);
    },
    [onOpenVoucher],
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
    group,
    isMonth,
    scope,
    setScope,
    tab,
    setTab,
    openVoucher,
    canCreateVoucher,
    setQuery,
    receivable,
    payable,
    totals: {
      receivable: rec?.balanceAmount ?? 0,
      payable: pay?.balanceAmount ?? 0,
      /** Phát sinh và đã thu của phải thu (thẻ tổng khi xem theo tháng). */
      billed: rec?.totalAmount ?? 0,
      received: rec?.paidAmount ?? 0,
      net: (rec?.balanceAmount ?? 0) - (pay?.balanceAmount ?? 0),
    },
    loading: receivable.isLoading || payable.isLoading,
    isError: receivable.isError || payable.isError,
  };
}

export type DebtGroupDrawerState = ReturnType<typeof useDebtGroupDrawer>;
