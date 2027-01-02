import type { CashflowDirection } from "@/v2/core/cashflow-vouchers";

/** Tài khoản của một mục đích dòng tiền ở một chiều, lấy từ Quy tắc hạch toán. */
export interface PurposeAccount {
  purpose: string;
  direction: CashflowDirection;
  accountCode: string;
  accountName: string;
}
