import type { DebtDirection } from "@/v2/core/debts";

/** Key `debts-overview` (không phải `overview`) để không trùng tab Tổng quan của trang gộp. */
export const GARAGE_DEBTS_TABS = [
  "debts-overview",
  "receivable",
  "payable",
] as const;
export type GarageDebtsTabKey = (typeof GARAGE_DEBTS_TABS)[number];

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

/** Id bảng (lưu cấu hình cột) theo chiều nợ. */
export const GARAGE_DEBTS_TABLE_IDS: Record<DebtDirection, string> = {
  RECEIVABLE: "erp-debts-garage-receivable-table",
  PAYABLE: "erp-debts-garage-payable-table",
};
