import type { GarageCashflowListFilter } from "../../api";

export const GARAGE_CASHFLOW_TABLE_ID = "erp-cashflow-vouchers-garage-table";
export const GARAGE_CASHFLOW_FORECAST_TABLE_ID =
  "erp-cashflow-vouchers-garage-forecast-table";

export enum GarageCashflowTab {
  OVERVIEW = "overview",
  VOUCHERS = "vouchers",
  /** Phiếu dự thu, dự chi (trạng thái EXPECTED), có cột quá hạn. */
  FORECAST = "forecast",
}

/** Bộ lọc cố định của từng tab, gửi kèm list và xuất Excel. */
export const GARAGE_CASHFLOW_TAB_FILTERS: Record<
  GarageCashflowTab,
  GarageCashflowListFilter
> = {
  [GarageCashflowTab.OVERVIEW]: {},
  [GarageCashflowTab.VOUCHERS]: {},
  [GarageCashflowTab.FORECAST]: { status: "EXPECTED" },
};
