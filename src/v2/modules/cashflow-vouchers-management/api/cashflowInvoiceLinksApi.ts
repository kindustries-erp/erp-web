import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  CashflowInvoiceSuggestion,
  CashflowLinkResult,
} from "./dtos/cashflowManagement.dto";

export const CASHFLOW_LINKS_BASE = "/api/v2/cashflow-links-flow-finance";
const SUGGESTION_LIMIT = 10;

const url = (voucherId: string, tail: string) =>
  `${CASHFLOW_LINKS_BASE}/vouchers/${voucherId}/${tail}`;

/** Link hóa đơn chỉ để tra cứu: không cấn trừ công nợ, không sinh bút toán. */
export const cashflowInvoiceLinksApi = {
  suggestions: async (voucherId: string, search = "") => {
    const { data } = await v2HttpClient.get<{
      items: CashflowInvoiceSuggestion[];
    }>(url(voucherId, "invoice-suggestions"), {
      params: { limit: SUGGESTION_LIMIT, ...(search ? { search } : {}) },
    });
    return data.items ?? [];
  },
  link: async (
    voucherId: string,
    invoiceIds: string[],
    linkSource: "MANUAL" | "SUGGESTION",
  ) =>
    (
      await flowRequest<CashflowLinkResult>({
        url: url(voucherId, "invoice-links"),
        body: { invoiceIds, linkSource },
      })
    ).data,
  unlink: async (voucherId: string, invoiceId: string) => {
    await flowRequest({
      url: url(voucherId, `invoice-links/${invoiceId}`),
      method: "DELETE",
    });
  },
};
