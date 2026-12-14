import { useQuery } from "@tanstack/react-query";
import { invoiceNetoffApi } from "../invoiceNetoffApi";

export function useInvoiceNetoffQuery(invoiceId: string) {
  return useQuery({
    queryKey: ["invoices-finance", "netoff", invoiceId],
    queryFn: () => invoiceNetoffApi.list(invoiceId),
    retry: false,
  });
}
