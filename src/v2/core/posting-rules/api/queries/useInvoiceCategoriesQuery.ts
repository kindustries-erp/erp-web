import { useQuery } from "@tanstack/react-query";
import { fetchInvoiceCategories } from "../postingRulesApi";
import { postingRulesKeys } from "./postingRulesKeys";

/** Danh mục phân loại hóa đơn */
export function useInvoiceCategoriesQuery() {
  return useQuery({
    queryKey: postingRulesKeys.invoiceCategories(),
    queryFn: fetchInvoiceCategories,
    staleTime: 60_000,
  });
}
