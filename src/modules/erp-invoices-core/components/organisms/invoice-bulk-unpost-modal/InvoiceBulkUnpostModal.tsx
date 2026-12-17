import { useMutation, useQueries } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { ConfirmModal } from "@/shared/components/ConfirmModal";
import {
  erpInvoicesCoreApi,
  type ErpInvoice,
} from "@/modules/erp-invoices-core/api/erpInvoicesCoreApi";

export interface InvoiceBulkUnpostModalProps {
  open: boolean;
  onClose: () => void;
  selectedInvoiceIds: string[];
  invoices: ErpInvoice[];
  onSuccess: () => void;
}

/** Gỡ bút toán sổ cũ cho nhiều hóa đơn. Sổ cũ không còn nhận bút toán mới. */
export function InvoiceBulkUnpostModal({
  open,
  onClose,
  selectedInvoiceIds,
  invoices,
  onSuccess,
}: InvoiceBulkUnpostModalProps) {
  // Hóa đơn chọn ở trang khác không có trong danh sách đang hiện
  const missing = useQueries({
    queries: selectedInvoiceIds
      .filter((id) => !invoices.some((inv) => inv.id === id))
      .map((id) => ({
        queryKey: ["erp-invoice-bulk-unpost", id],
        queryFn: () => erpInvoicesCoreApi.get(id),
        enabled: open,
      })),
  });
  const selected = [
    ...invoices.filter((inv) => selectedInvoiceIds.includes(inv.id)),
    ...missing.flatMap((q) => (q.data ? [q.data as ErpInvoice] : [])),
  ];
  const posted = selected.filter((inv) => inv.postingStatus === "POSTED");
  const skipped = selected.length - posted.length;

  const unpost = useMutation({
    mutationFn: async () => {
      for (const inv of posted) {
        await erpInvoicesCoreApi.unpostInvoice(inv.id);
      }
    },
    onSuccess: () => {
      toast.success("Hủy hạch toán hàng loạt thành công!");
      onSuccess();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err.message ||
          "Có lỗi khi hủy hạch toán",
      );
    },
  });

  return (
    <ConfirmModal
      open={open}
      title="Hủy hạch toán hàng loạt"
      message={
        <div className="space-y-4">
          <p>
            {posted.length > 0
              ? `Gỡ bút toán sổ cũ của ${posted.length} hóa đơn? Gỡ rồi không ghi lại được trên sổ cũ.`
              : "Không có hóa đơn nào khả dụng để hủy hạch toán!"}
          </p>
          {skipped > 0 && (
            <div className="flex items-start gap-2 py-2 px-3 bg-muted text-sm rounded-lg border border-border">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Đã bỏ qua {skipped} hóa đơn vì chưa được hạch toán.</span>
            </div>
          )}
        </div>
      }
      confirmLabel="Hủy hạch toán"
      onConfirm={() => unpost.mutate()}
      onCancel={onClose}
      loading={unpost.isPending}
      confirmDisabled={posted.length === 0}
      danger
    />
  );
}
