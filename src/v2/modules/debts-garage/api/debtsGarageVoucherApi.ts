import type { GarageCaseVoucherPayload } from "@/v2/core/cases-garage";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

/** Ghi phiếu thu chi garage V2 (orchestrator `debts-flow-garage`). Có `caseId` thì API lấy chi nhánh theo phiếu. */
export const GARAGE_VOUCHERS_BASE = "/api/v2/cashflow-vouchers-garage";

export interface DebtVoucherCreated {
  id: string;
  voucherCode: string;
}

export const debtsGarageVoucherApi = {
  create: async (
    payload: GarageCaseVoucherPayload & { caseId: string },
  ): Promise<DebtVoucherCreated> =>
    (await v2HttpClient.post<DebtVoucherCreated>(GARAGE_VOUCHERS_BASE, payload))
      .data,
};
