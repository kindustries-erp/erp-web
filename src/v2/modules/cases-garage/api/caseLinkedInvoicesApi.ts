import { flowRequest } from "@/v2/shared/api/flowResult";
import type {
  CaseLinkInvoiceItem,
  CaseLinkInvoicesResult,
  CaseUnlinkInvoiceResult,
} from "../domain/caseWrites.type";

const BASE = "/api/v2/cases-garage";

/**
 * Gắn, gỡ hóa đơn liên kết của phiếu, gửi kèm `Idempotency-Key`. Hóa đơn đã gắn thì backend bỏ qua
 * (`skippedInvoiceIds`).
 */
export const caseLinkedInvoicesApi = {
  link: async (
    caseId: string,
    items: CaseLinkInvoiceItem[],
  ): Promise<CaseLinkInvoicesResult> =>
    (
      await flowRequest<CaseLinkInvoicesResult>({
        url: `${BASE}/${caseId}/linked-invoices`,
        body: { items },
      })
    ).data,

  unlink: async (
    caseId: string,
    linkedId: string,
  ): Promise<CaseUnlinkInvoiceResult> =>
    (
      await flowRequest<CaseUnlinkInvoiceResult>({
        url: `${BASE}/${caseId}/linked-invoices/${linkedId}`,
        method: "DELETE",
      })
    ).data,
};
