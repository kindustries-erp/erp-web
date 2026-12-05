import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateInvoicePayload } from "@/v2/core/invoices";
import { invoicesFinanceApi } from "../financeInvoiceV2Api";

/** Mutations cập nhật và xóa mềm hóa đơn trên API V2 */
export function useInvoiceMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["finance-invoices"] });
    void queryClient.invalidateQueries({ queryKey: ["invoices-finance"] });
  };

  const updateInvoice = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateInvoicePayload;
    }) => invoicesFinanceApi.update(id, payload),
    onSuccess: invalidateAll,
  });

  const deleteInvoice = useMutation({
    mutationFn: (id: string) => invoicesFinanceApi.remove(id),
    onSuccess: invalidateAll,
  });

  return { updateInvoice, deleteInvoice };
}
