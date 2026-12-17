import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  CaseLinkInvoiceItem,
  CaseLinkInvoicesResult,
} from "../../domain/caseWrites.type";
import { caseLinkedInvoicesApi } from "../caseLinkedInvoicesApi";
import { invalidateCaseData } from "./invalidateCaseData";

interface LinkCallbacks {
  /** Kết quả gắn có `skippedInvoiceIds` (hóa đơn đã gắn trước đó) để UI báo lại. */
  onLinked?: (result: CaseLinkInvoicesResult) => void;
  onUnlinked?: () => void;
  onError?: (error: unknown) => void;
}

/**
 * Gắn, gỡ hóa đơn liên kết của một phiếu. Phiếu OJ có thể đổi cờ công nợ nên sau mỗi lần ghi
 * tải lại cả phiếu (danh sách, tài chính, chứng từ, sơ đồ) và dashboard.
 */
export function useCaseLinkedInvoiceMutations(
  caseId: string,
  { onLinked, onUnlinked, onError }: LinkCallbacks = {},
) {
  const client = useQueryClient();
  const settle = () => invalidateCaseData(client);

  const link = useMutation({
    mutationFn: (items: CaseLinkInvoiceItem[]) =>
      caseLinkedInvoicesApi.link(caseId, items),
    onSuccess: (result) => onLinked?.(result),
    onError: (error) => onError?.(error),
    onSettled: settle,
  });
  const unlink = useMutation({
    mutationFn: (linkedId: string) =>
      caseLinkedInvoicesApi.unlink(caseId, linkedId),
    onSuccess: () => onUnlinked?.(),
    onError: (error) => onError?.(error),
    onSettled: settle,
  });

  return {
    link: link.mutate,
    unlink: unlink.mutate,
    /** Gỡ và chờ xong; sơ đồ chứng từ dùng để giữ hộp xác nhận tới khi có kết quả. */
    unlinkAsync: (linkedId: string) =>
      unlink.mutateAsync(linkedId).then(() => undefined),
    isSaving: link.isPending || unlink.isPending,
  };
}
