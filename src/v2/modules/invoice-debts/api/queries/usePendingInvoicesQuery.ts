import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoiceDebtPartnerType } from "../../domain/entities/invoiceDebt";
import { useInvoiceDebtsSource } from "../useInvoiceDebtsSource";
import { invoiceDebtsKeys } from "./invoiceDebtsKeys";

export const usePendingInvoicesQuery = (
  query: Pick<V2TableQuery, "page" | "pageSize" | "search">,
  partnerType: InvoiceDebtPartnerType,
) => {
  const { api, keyOf } = useInvoiceDebtsSource();
  return useQuery({
    queryKey: keyOf(invoiceDebtsKeys.pendingInvoices(partnerType, query)),
    queryFn: () => api.pendingInvoices(query, partnerType),
    placeholderData: keepPreviousData,
  });
};
