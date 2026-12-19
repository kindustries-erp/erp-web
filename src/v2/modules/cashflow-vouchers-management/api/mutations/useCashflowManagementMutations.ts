import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cashflowInvoiceLinksApi as links } from "../cashflowInvoiceLinksApi";
import { cashflowImportApi as importApi } from "../cashflowImportApi";
import { cashflowManagementApi as api } from "../cashflowManagementApi";
import type {
  CashflowImportInput,
  CashflowManagementUpdatePayload,
  CashflowManualCreatePayload,
} from "../dtos/cashflowManagement.dto";
import { cashflowManagementKeys } from "../queries/cashflowManagementKeys";

/** Sửa nhãn, nhập tay, import, hoàn tác lô, link và gỡ link hóa đơn. Xong (kể cả lỗi một phần) thì làm mới list, detail và gợi ý. */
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

  const createManual = useMutation({
    mutationFn: (payload: CashflowManualCreatePayload) =>
      api.createManual(payload),
    onSuccess: invalidate,
  });
  // Chỉ đọc: không làm mới cache.
  const previewImport = useMutation({
    mutationFn: (input: CashflowImportInput) => importApi.previewImport(input),
  });
  const importStatement = useMutation({
    mutationFn: (input: CashflowImportInput) =>
      importApi.importStatement(input),
    onSuccess: invalidate,
  });
  const rollbackBatch = useMutation({
    mutationFn: (batchId: string) => importApi.rollbackBatch(batchId),
    onSuccess: invalidate,
  });

  return {
    update,
    link,
    unlink,
    createManual,
    previewImport,
    importStatement,
    rollbackBatch,
  };
}
