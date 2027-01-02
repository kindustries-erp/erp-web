import { V2ErpResource } from "@/v2/shared/types";

/** Quyền của từng nguồn dòng tiền: sao kê ngân hàng, sổ quỹ tiền mặt. */
export const CASHFLOW_SOURCE_RESOURCE = {
  BANK: V2ErpResource.BANK_STATEMENTS,
  CASH: V2ErpResource.CASH_STATEMENTS,
} as const;
