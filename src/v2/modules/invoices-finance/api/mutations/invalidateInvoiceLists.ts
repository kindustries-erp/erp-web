import type { QueryClient } from "@tanstack/react-query";

/** Đồng bộ / nhập XML đổi danh sách, chip đếm tab và dashboard (đều dưới `finance-invoices`). */
export function invalidateInvoiceLists(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ["finance-invoices"] });
  void queryClient.invalidateQueries({ queryKey: ["invoices-finance"] });
}
