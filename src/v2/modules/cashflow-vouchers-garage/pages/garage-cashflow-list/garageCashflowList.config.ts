import type { GarageCashflowListFilter } from "../../api";

export const GARAGE_CASHFLOW_TABLE_ID = "erp-cashflow-vouchers-garage-table";

export enum GarageCashflowTab {
  OVERVIEW = "overview",
  /** Mọi phiếu: thu, chi, dự thu, dự chi (phân biệt bằng cột Loại). */
  VOUCHERS = "vouchers",
}

/** Tab mở khi URL chưa có `?tab=`: nhân viên nhập liệu vào thẳng danh sách phiếu. */
export const GARAGE_CASHFLOW_DEFAULT_TAB = GarageCashflowTab.VOUCHERS;

export const isGarageCashflowTab = (key: string): key is GarageCashflowTab =>
  (Object.values(GarageCashflowTab) as string[]).includes(key);

/** Bộ lọc cố định của từng tab, gửi kèm list và xuất Excel. */
export const GARAGE_CASHFLOW_TAB_FILTERS: Record<
  GarageCashflowTab,
  GarageCashflowListFilter
> = {
  [GarageCashflowTab.OVERVIEW]: {},
  [GarageCashflowTab.VOUCHERS]: {},
};
