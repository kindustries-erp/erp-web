import {
  DEBT_GROUP_BY_PARAM,
  type DebtDirection,
  type DebtGroupBy,
} from "@/v2/core/debts";

/** Key `debts-overview` (không phải `overview`) để không trùng tab Tổng quan của trang gộp. */
export enum GarageDebtsTab {
  OVERVIEW = "debts-overview",
  RECEIVABLE = "receivable",
  PAYABLE = "payable",
}

export const GARAGE_DEBTS_TABS = [
  GarageDebtsTab.OVERVIEW,
  GarageDebtsTab.RECEIVABLE,
  GarageDebtsTab.PAYABLE,
] as const;
export type GarageDebtsTabKey = `${GarageDebtsTab}`;

/** Tab bảng và chiều nợ tương ứng. */
export const GARAGE_DEBTS_TAB_DIRECTION: Record<
  Exclude<GarageDebtsTabKey, "debts-overview">,
  DebtDirection
> = {
  receivable: "RECEIVABLE",
  payable: "PAYABLE",
};

export const isGarageDebtsTab = (key: string): key is GarageDebtsTabKey =>
  (GARAGE_DEBTS_TABS as readonly string[]).includes(key);

/** Khóa URL của phạm vi "còn nợ / tất cả" (không tiền tố tab nên dùng chung cho Phải thu và Phải trả). */
export const GARAGE_DEBTS_SCOPE_PARAM = "debts.scope";

/** Tham số URL các tab công nợ dùng chung ("Xem theo" và phạm vi). */
export const GARAGE_DEBTS_SHARED_PARAMS = [
  DEBT_GROUP_BY_PARAM,
  GARAGE_DEBTS_SCOPE_PARAM,
] as const;

/** Id bảng (lưu cấu hình cột) theo chiều nợ. */
export const GARAGE_DEBTS_TABLE_IDS: Record<DebtDirection, string> = {
  RECEIVABLE: "erp-debts-garage-receivable-table",
  PAYABLE: "erp-debts-garage-payable-table",
};

/** Gộp theo tháng có bộ cột riêng nên lưu cấu hình cột riêng. */
export const garageDebtsTableId = (
  direction: DebtDirection,
  groupBy: DebtGroupBy,
): string =>
  groupBy === "month"
    ? "erp-debts-garage-receivable-month-table"
    : GARAGE_DEBTS_TABLE_IDS[direction];
