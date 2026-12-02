import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  CaseLinkInvoiceItem,
  CaseLinkInvoicesResult,
  CaseUnlinkInvoiceResult,
} from "../domain/caseWrites.type";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

/** Gắn, gỡ hóa đơn liên kết của phiếu. Hóa đơn đã gắn thì backend bỏ qua (`skippedInvoiceIds`). */
export const caseLinkedInvoicesApi = {
  link: async (
    caseId: string,
    items: CaseLinkInvoiceItem[],
    branchId?: string,
  ): Promise<CaseLinkInvoicesResult> => {
    const { data } = await v2HttpClient.post<{ data: CaseLinkInvoicesResult }>(
      `${BASE}/${caseId}/linked-invoices`,
      { items },
      branchHeaders(branchId),
    );
    return data.data;
  },

  unlink: async (
    caseId: string,
    linkedId: string,
    branchId?: string,
  ): Promise<CaseUnlinkInvoiceResult> => {
    const { data } = await v2HttpClient.delete<{
      data: CaseUnlinkInvoiceResult;
    }>(
      `${BASE}/${caseId}/linked-invoices/${linkedId}`,
      branchHeaders(branchId),
    );
    return data.data;
  },
};
