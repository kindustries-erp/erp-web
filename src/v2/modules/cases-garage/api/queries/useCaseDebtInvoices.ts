import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { GarageDebtInvoicePickQuery } from "@/v2/core/cases-garage";
import { caseDebtInvoicesApi } from "../caseDebtInvoicesApi";
import { casesKeys } from "./casesKeys";

/** Hóa đơn còn cấn được cho một khoản. Số còn lại đổi theo người khác nên không giữ cache. */
export const useDebtInvoiceCandidatesQuery = (
  caseId: string,
  debtId: string,
  query: GarageDebtInvoicePickQuery,
  enabled: boolean,
) =>
  useQuery({
    queryKey: [
      ...casesKeys.detailResource(caseId, "debt-invoice-candidates"),
      debtId,
      query,
    ],
    queryFn: () => caseDebtInvoicesApi.candidates(debtId, query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
