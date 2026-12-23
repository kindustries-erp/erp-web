import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  GarageCaseEinvoiceCreateResponse,
  GarageCaseEinvoiceDraft,
  GarageCaseEinvoiceDraftsResponse,
  GarageCaseEinvoicePdf,
  GarageCaseEinvoiceRole,
} from "@/v2/core/cases-garage";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

/** Hóa đơn nháp Viettel SInvoice của phiếu (chỉ phiếu kết thúc có chọn xuất hóa đơn). */
export const caseEinvoiceDraftsApi = {
  list: async (caseId: string, branchId?: string) =>
    (
      await v2HttpClient.get<GarageCaseEinvoiceDraftsResponse>(
        `${BASE}/${caseId}/einvoice-drafts`,
        branchHeaders(branchId),
      )
    ).data,

  /** Đã có nháp của bên đó thì trả nháp cũ (`created: false`), không gửi lại Viettel. */
  create: async (
    caseId: string,
    buyerRole: GarageCaseEinvoiceRole,
    branchId?: string,
  ) =>
    (
      await v2HttpClient.post<GarageCaseEinvoiceCreateResponse>(
        `${BASE}/${caseId}/einvoice-drafts`,
        { buyerRole },
        branchHeaders(branchId),
      )
    ).data,

  /** PDF xem trước khi tạo; Viettel không lưu. */
  preview: async (
    caseId: string,
    buyerRole: GarageCaseEinvoiceRole,
    branchId?: string,
  ) =>
    (
      await v2HttpClient.post<GarageCaseEinvoicePdf>(
        `${BASE}/${caseId}/einvoice-drafts/preview`,
        { buyerRole },
        branchHeaders(branchId),
      )
    ).data,

  /** PDF của nháp đã gửi. */
  pdf: async (caseId: string, draftId: string, branchId?: string) =>
    (
      await v2HttpClient.get<GarageCaseEinvoicePdf>(
        `${BASE}/${caseId}/einvoice-drafts/${draftId}/pdf`,
        branchHeaders(branchId),
      )
    ).data,

  /** Tra lại Viettel: nháp đã phát hành, còn nháp, hay đã bị xóa. */
  refresh: async (caseId: string, draftId: string, branchId?: string) =>
    (
      await v2HttpClient.post<GarageCaseEinvoiceDraft>(
        `${BASE}/${caseId}/einvoice-drafts/${draftId}/refresh`,
        undefined,
        branchHeaders(branchId),
      )
    ).data,

  /** Thay nháp theo phiếu hiện tại; nháp cũ chưa xóa trên SInvoice thì 409. */
  replace: async (caseId: string, draftId: string, branchId?: string) =>
    (
      await v2HttpClient.post<GarageCaseEinvoiceCreateResponse>(
        `${BASE}/${caseId}/einvoice-drafts/${draftId}/replace`,
        undefined,
        branchHeaders(branchId),
      )
    ).data,
};
