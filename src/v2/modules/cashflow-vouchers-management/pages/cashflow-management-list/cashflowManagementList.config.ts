import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

export interface CashflowManagementTab {
  /** Khóa tab trên URL (`?tab=`). */
  key: "bank" | "cash";
  sourceType: CashflowSourceType;
  tableId: string;
  /** Tham số URL giữ tài khoản / sổ quỹ đang lọc. */
  accountParam: "bankAccount" | "cashBook";
  permission: { collection: V2ErpResource; action: V2ErpAction };
}

export const CASHFLOW_MANAGEMENT_TABS: readonly CashflowManagementTab[] = [
  {
    key: "bank",
    sourceType: "BANK",
    tableId: "v2-cashflow-management-bank",
    accountParam: "bankAccount",
    permission: {
      collection: V2ErpResource.BANK_STATEMENTS,
      action: V2ErpAction.READ,
    },
  },
  {
    key: "cash",
    sourceType: "CASH",
    tableId: "v2-cashflow-management-cash",
    accountParam: "cashBook",
    permission: {
      collection: V2ErpResource.CASH_STATEMENTS,
      action: V2ErpAction.READ,
    },
  },
];

/** Không có `?tab=`: link cũ mang tài khoản hoặc bộ lọc của bảng thì mở bảng đó, còn lại mở Tổng quan. */
export const defaultCashflowTab = (search: URLSearchParams): string =>
  CASHFLOW_MANAGEMENT_TABS.find(
    (tab) =>
      search.has(tab.accountParam) ||
      [...search.keys()].some((key) => key.startsWith(`${tab.key}.`)),
  )?.key ?? "overview";

/** Đủ một trong hai quyền là vào được trang. */
export const CASHFLOW_MANAGEMENT_PERMISSIONS = CASHFLOW_MANAGEMENT_TABS.map(
  (tab) => tab.permission,
);
