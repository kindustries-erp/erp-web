import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  EinvoiceDraftCreateResult,
  EinvoiceDraftRow,
  EinvoiceDraftStatus,
  EinvoicePdf,
  ManualEinvoice,
} from "../domain/einvoiceDraft.type";

const BASE = "/api/v2/einvoice-drafts-finance";

export interface EinvoiceDraftListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: EinvoiceDraftStatus;
}

/** Hóa đơn nháp Viettel SInvoice của mọi nguồn, và nháp nhập tay. */
export const einvoiceDraftsApi = {
  list: async (params: EinvoiceDraftListParams) =>
    (
      await v2HttpClient.get<V2PaginatedResponse<EinvoiceDraftRow>>(BASE, {
        params,
      })
    ).data,

  previewManual: async (input: ManualEinvoice) =>
    (await v2HttpClient.post<EinvoicePdf>(`${BASE}/manual/preview`, input))
      .data,

  /** `documentId` cố định theo lần mở form: gửi lại không tạo nháp thứ hai. */
  createManual: async (documentId: string, input: ManualEinvoice) =>
    (
      await v2HttpClient.post<EinvoiceDraftCreateResult>(`${BASE}/manual`, {
        documentId,
        ...input,
      })
    ).data,

  pdf: async (id: string) =>
    (await v2HttpClient.get<EinvoicePdf>(`${BASE}/${id}/pdf`)).data,

  /** Tra lại Viettel: nháp đã phát hành, còn nháp, hay đã bị xóa. */
  refresh: async (id: string) =>
    (await v2HttpClient.post<EinvoiceDraftRow>(`${BASE}/${id}/refresh`)).data,

  /** Thay nháp nhập tay; nháp cũ chưa xóa trên SInvoice thì 409. */
  replaceManual: async (id: string, manual: ManualEinvoice) =>
    (
      await v2HttpClient.post<EinvoiceDraftCreateResult>(
        `${BASE}/${id}/replace`,
        { manual },
      )
    ).data,
};
