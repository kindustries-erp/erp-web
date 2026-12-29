import type {
  GarageDebtInvoiceCandidates,
  GarageDebtInvoicePickQuery,
} from "@/v2/core/cases-garage";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { compactParams } from "./garageRequest";

/** Hóa đơn còn cấn được cho một khoản công nợ garage. Cấn và gỡ đi qua `caseSettlementApi`. */
export const caseDebtInvoicesApi = {
  candidates: async (
    debtId: string,
    query: GarageDebtInvoicePickQuery,
  ): Promise<GarageDebtInvoiceCandidates> =>
    (
      await v2HttpClient.get(
        `/api/v2/debt-invoices-garage/debts/${debtId}/candidates`,
        { params: compactParams({ ...query, search: query.search.trim() }) },
      )
    ).data,
};
