import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  GarageCaseEinvoiceCreateResponse,
  GarageCaseEinvoicePdf,
  GarageCaseEinvoiceRole,
} from "@/v2/core/cases-garage";
import { caseEinvoiceDraftsApi } from "../caseEinvoiceDraftsApi";
import { casesKeys } from "./casesKeys";

export const caseEinvoiceDraftsKey = (caseId: string) =>
  casesKeys.detailResource(caseId, "einvoice-drafts");

/** Danh sách nháp và bên còn tạo được nháp; khóa nằm dưới phiếu nên tải lại cùng phiếu. */
export const useCaseEinvoiceDraftsQuery = (caseId: string, enabled = true) =>
  useQuery({
    queryKey: caseEinvoiceDraftsKey(caseId),
    queryFn: () => caseEinvoiceDraftsApi.list(caseId),
    enabled: enabled && Boolean(caseId),
    staleTime: 30_000,
  });

interface EinvoiceCallbacks {
  onCreated?: (result: GarageCaseEinvoiceCreateResponse) => void;
  onPdf?: (pdf: GarageCaseEinvoicePdf) => void;
  onError?: (error: unknown) => void;
}

/**
 * Tạo nháp, xem trước, lấy PDF và cập nhật trạng thái nháp từ Viettel. Tạo và cập nhật tải lại danh sách
 * nháp (kể cả khi lỗi, vì backend vẫn ghi nháp FAILED).
 */
export function useCaseEinvoiceDraftMutations(
  caseId: string,
  { onCreated, onPdf, onError }: EinvoiceCallbacks = {},
) {
  const client = useQueryClient();
  const reload = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: caseEinvoiceDraftsKey(caseId) }),
      // Cột HĐ Viettel ở danh sách phiếu.
      client.invalidateQueries({ queryKey: casesKeys.lists() }),
    ]);

  const create = useMutation({
    mutationFn: (role: GarageCaseEinvoiceRole) =>
      caseEinvoiceDraftsApi.create(caseId, role),
    onSuccess: (result) => onCreated?.(result),
    onError: (error) => onError?.(error),
    onSettled: reload,
  });
  const preview = useMutation({
    mutationFn: (role: GarageCaseEinvoiceRole) =>
      caseEinvoiceDraftsApi.preview(caseId, role),
    onSuccess: (pdf) => onPdf?.(pdf),
    onError: (error) => onError?.(error),
  });
  const pdf = useMutation({
    mutationFn: (draftId: string) => caseEinvoiceDraftsApi.pdf(caseId, draftId),
    onSuccess: (file) => onPdf?.(file),
    onError: (error) => onError?.(error),
  });
  const refresh = useMutation({
    mutationFn: (draftId: string) =>
      caseEinvoiceDraftsApi.refresh(caseId, draftId),
    onError: (error) => onError?.(error),
    onSettled: reload,
  });
  /** Lỗi do nơi gọi xử lý (hiện trong hộp thoại), không qua `onError` chung. */
  const replace = useMutation({
    mutationFn: (draftId: string) =>
      caseEinvoiceDraftsApi.replace(caseId, draftId),
    onSettled: reload,
  });

  return {
    create: create.mutate,
    preview: preview.mutate,
    pdf: pdf.mutate,
    refresh: refresh.mutate,
    replace: replace.mutate,
    /** Thao tác đang chạy và đối tượng của nó, để chỉ nút vừa bấm hiện vòng quay. */
    pending: {
      create: create.isPending ? create.variables : undefined,
      preview: preview.isPending ? preview.variables : undefined,
      pdf: pdf.isPending ? pdf.variables : undefined,
      refresh: refresh.isPending ? refresh.variables : undefined,
      replace: replace.isPending ? replace.variables : undefined,
    },
    isBusy:
      create.isPending ||
      preview.isPending ||
      pdf.isPending ||
      refresh.isPending ||
      replace.isPending,
  };
}
