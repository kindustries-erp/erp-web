import type { GarageCashflowListFilter } from "../../api";

export const GARAGE_CASHFLOW_TABLE_ID = "erp-cashflow-vouchers-garage-table";

export enum GarageCashflowTab {
  OVERVIEW = "overview",
  /** Mọi phiếu: thu, chi, dự thu, dự chi (phân biệt bằng cột Loại). */
  VOUCHERS = "vouchers",
}

/** Bộ lọc cố định của từng tab, gửi kèm list và xuất Excel. */
export const GARAGE_CASHFLOW_TAB_FILTERS: Record<
  GarageCashflowTab,
  GarageCashflowListFilter
> = {
  [GarageCashflowTab.OVERVIEW]: {},
  [GarageCashflowTab.VOUCHERS]: {},
};
