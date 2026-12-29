import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoiceDebtPartnerType } from "../../domain/entities/invoiceDebt";
import { invoiceDebtsV2Api } from "../invoiceDebtsApi";
import { invoiceDebtsKeys } from "./invoiceDebtsKeys";

export const usePendingInvoicesQuery = (
  query: Pick<V2TableQuery, "page" | "pageSize" | "search">,
  partnerType: InvoiceDebtPartnerType,
) =>
  useQuery({
    queryKey: invoiceDebtsKeys.pendingInvoices(partnerType, query),
    queryFn: () => invoiceDebtsV2Api.pendingInvoices(query, partnerType),
    placeholderData: keepPreviousData,
  });
