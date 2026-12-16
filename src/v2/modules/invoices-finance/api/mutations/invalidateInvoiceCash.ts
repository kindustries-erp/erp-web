import type { QueryClient } from "@tanstack/react-query";

/** Cấn trừ và liên kết đổi cả hóa đơn, sao kê và nhật ký chung. */
export function invalidateInvoiceCash(queryClient: QueryClient) {
  for (const queryKey of [
    ["finance-invoices"],
    ["invoices-finance"],
    ["v2", "cashflow-vouchers-management"],
    ["v2-journal-entries"],
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}
