import type { InvoiceListFilter } from "@/v2/core/invoices";
import { useTabUrlFilter } from "./useTabUrlFilter";

const FILTERS: readonly InvoiceListFilter[] = [
  "all",
  "new",
  "replacement",
  "adjustment",
  "pdf-available",
  "pdf-missing",
];

/** Giá trị lạ hoặc thiếu trên URL thì coi là "Tất cả" */
export const parseInvoiceListFilter = (
  value: string | null,
): InvoiceListFilter => FILTERS.find((item) => item === value) ?? "all";

/** Mục "Bộ lọc" của danh sách hóa đơn (`in.status`, `out.status`). */
export function useInvoiceListFilter(tabKey: "in" | "out") {
  const { filter, setFilter } = useTabUrlFilter(tabKey, parseInvoiceListFilter);
  return { listFilter: filter, setListFilter: setFilter };
}
