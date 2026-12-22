import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  EinvoiceDraftRow,
  EinvoiceDraftStatus,
  ManualEinvoice,
} from "../../domain/einvoiceDraft.type";
import { einvoiceDraftsApi } from "../einvoiceDraftsApi";

export const EINVOICE_DRAFTS_QUERY_KEY = ["finance-einvoice-drafts"];

export function useEinvoiceDraftList(
  status: EinvoiceDraftStatus | undefined,
  { page, pageSize, search }: V2TableQuery,
): V2ModuleListData<EinvoiceDraftRow> & { isError: boolean } {
  const params = {
    page,
    pageSize,
    search: search?.trim() || undefined,
    status,
  };
  const result = useQuery({
    queryKey: [...EINVOICE_DRAFTS_QUERY_KEY, params],
    queryFn: () => einvoiceDraftsApi.list(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return {
    items: result.data?.items ?? [],
    total: result.data?.pagination.total ?? 0,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
    isError: result.isError,
  };
}

/** Form đang lưu: `draftId` có khi thay nháp cũ, không có thì tạo mới theo `documentId`. */
export interface SaveManualEinvoiceInput {
  documentId: string;
  draftId?: string;
  input: ManualEinvoice;
}

/** Tạo, thay, tra và lấy PDF; lỗi khi lưu vẫn tải lại danh sách vì backend ghi nháp FAILED. */
export function useEinvoiceDraftMutations() {
  const reload = useV2InvalidateQueries(EINVOICE_DRAFTS_QUERY_KEY);
  return {
    save: useMutation({
      mutationFn: ({ documentId, draftId, input }: SaveManualEinvoiceInput) =>
        draftId
          ? einvoiceDraftsApi.replaceManual(draftId, input)
          : einvoiceDraftsApi.createManual(documentId, input),
      onSettled: () => reload(),
    }),
    preview: useMutation({ mutationFn: einvoiceDraftsApi.previewManual }),
    pdf: useMutation({ mutationFn: einvoiceDraftsApi.pdf }),
    refresh: useMutation({
      mutationFn: einvoiceDraftsApi.refresh,
      onSettled: () => reload(),
    }),
    reload,
  };
}
