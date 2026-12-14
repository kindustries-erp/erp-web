import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoiceNetoffApi } from "../invoiceNetoffApi";

/** Cấn và bỏ cấn từ hóa đơn; làm mới cả hóa đơn, sao kê và nhật ký chung. */
export function useInvoiceNetoffMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    for (const queryKey of [
      ["finance-invoices"],
      ["invoices-finance"],
      ["v2", "cashflow-vouchers-management"],
      ["v2-journal-entries"],
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };

  const allocate = useMutation({
    mutationFn: ({
      invoiceId,
      items,
    }: {
      invoiceId: string;
      items: { id: string; amount: number }[];
    }) => invoiceNetoffApi.allocate(invoiceId, items),
    onSettled: invalidate,
  });

  const reverse = useMutation({
    mutationFn: (allocationId: string) =>
      invoiceNetoffApi.reverse(allocationId),
    onSettled: invalidate,
  });

  return { allocate, reverse };
}
