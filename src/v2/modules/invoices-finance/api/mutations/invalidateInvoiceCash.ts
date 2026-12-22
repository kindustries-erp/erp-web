import type { QueryClient } from "@tanstack/react-query";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";

/** Cấn trừ và liên kết đổi cả hóa đơn, sao kê, nhật ký chung và sơ đồ chứng từ. */
export function invalidateInvoiceCash(queryClient: QueryClient) {
  for (const queryKey of [
    ["finance-invoices"],
    ["invoices-finance"],
    ["v2", "cashflow-vouchers-management"],
    ["v2-journal-entries"],
    v2TraceabilityKeys.all,
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}
