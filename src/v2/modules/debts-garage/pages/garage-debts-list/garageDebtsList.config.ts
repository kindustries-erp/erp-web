import type { DebtDirection } from "@/v2/core/debts";

export const GARAGE_DEBTS_TABS = ["overview", "receivable", "payable"] as const;
export type GarageDebtsTabKey = (typeof GARAGE_DEBTS_TABS)[number];

/** Tab bảng và chiều nợ tương ứng. */
export const GARAGE_DEBTS_TAB_DIRECTION: Record<
  Exclude<GarageDebtsTabKey, "overview">,
  DebtDirection
> = {
  receivable: "RECEIVABLE",
  payable: "PAYABLE",
};

/** Id bảng (lưu cấu hình cột) theo chiều nợ. */
export const GARAGE_DEBTS_TABLE_IDS: Record<DebtDirection, string> = {
  RECEIVABLE: "erp-debts-garage-receivable-table",
  PAYABLE: "erp-debts-garage-payable-table",
};
