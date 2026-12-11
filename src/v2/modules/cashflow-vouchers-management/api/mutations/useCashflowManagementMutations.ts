import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cashflowInvoiceLinksApi as links } from "../cashflowInvoiceLinksApi";
import { cashflowManagementApi as api } from "../cashflowManagementApi";
import type { CashflowManagementUpdatePayload } from "../dtos/cashflowManagement.dto";
import { cashflowManagementKeys } from "../queries/cashflowManagementKeys";

/** Sửa nhãn, link và gỡ link hóa đơn. Xong (kể cả lỗi một phần) thì làm mới list, detail và gợi ý. */
export function useCashflowManagementMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: cashflowManagementKeys.all });
  };

  const update = useMutation({
    mutationFn: (v: { id: string; payload: CashflowManagementUpdatePayload }) =>
      api.update(v.id, v.payload),
    onSuccess: invalidate,
  });
  const link = useMutation({
    mutationFn: (v: {
      id: string;
      invoiceIds: string[];
      linkSource: "MANUAL" | "SUGGESTION";
    }) => links.link(v.id, v.invoiceIds, v.linkSource),
    onSettled: invalidate,
  });
  const unlink = useMutation({
    mutationFn: (v: { id: string; invoiceId: string }) =>
      links.unlink(v.id, v.invoiceId),
    onSettled: invalidate,
  });

  return { update, link, unlink };
}
