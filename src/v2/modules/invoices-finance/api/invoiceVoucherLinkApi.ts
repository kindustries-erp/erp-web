import type { InvoiceVoucherLinkItem } from "@/v2/core/invoices";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const LINKS_BASE = "/api/v2/cashflow-links-flow-finance";
const SUGGESTION_LIMIT = 10;

/** Liên kết tra cứu từ phía hóa đơn: không cấn trừ công nợ, không sinh bút toán. */
export const invoiceVoucherLinkApi = {
  linked: async (invoiceId: string) =>
    (
      await v2HttpClient.get<{ items: InvoiceVoucherLinkItem[] }>(
        `${LINKS_BASE}/invoices/${invoiceId}/voucher-links`,
      )
    ).data.items ?? [],
  suggestions: async (invoiceId: string, search: string) =>
    (
      await v2HttpClient.get<{ items: InvoiceVoucherLinkItem[] }>(
        `${LINKS_BASE}/invoices/${invoiceId}/voucher-suggestions`,
        { params: { limit: SUGGESTION_LIMIT, search: search || undefined } },
      )
    ).data.items ?? [],
  link: async (invoiceId: string, voucherId: string) => {
    await flowRequest({
      url: `${LINKS_BASE}/invoices/${invoiceId}/voucher-links`,
      body: { voucherIds: [voucherId] },
    });
  },
  unlink: async (invoiceId: string, voucherId: string) => {
    await flowRequest({
      url: `${LINKS_BASE}/vouchers/${voucherId}/invoice-links/${invoiceId}`,
      method: "DELETE",
    });
  },
};
