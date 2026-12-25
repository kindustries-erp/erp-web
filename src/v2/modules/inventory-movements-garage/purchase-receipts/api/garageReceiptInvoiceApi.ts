import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { ReceiptInvoiceApi } from "@/v2/core/goods-receipts";

const BASE = "/api/v2/goods-receipt-invoices-garage";
const MAX_PAGE_SIZE = 200;

/** Hóa đơn của phiếu nhập Garage. Lệnh ghi gửi kèm `Idempotency-Key` nên bấm lại không ghi hai lần. */
export const garageReceiptInvoiceApi: ReceiptInvoiceApi = {
  pending: async (query) => {
    const { data } = await v2HttpClient.get(`${BASE}/pending`, {
      params: {
        page: query.page,
        pageSize: Math.min(query.pageSize, MAX_PAGE_SIZE),
        search: query.search?.trim() || undefined,
        dateFrom: query.dateRanges.receiptDate?.from || undefined,
        dateTo: query.dateRanges.receiptDate?.to || undefined,
      },
    });
    return {
      items: data.items,
      total: data.pagination.total,
      summaries: data.summaries,
    };
  },
  candidates: async ({ id }) =>
    (
      await v2HttpClient.get(`${BASE}/candidates`, {
        params: { invoiceItemId: id },
      })
    ).data,
  matchedReceipts: async (invoiceItemId) =>
    (await v2HttpClient.get(`${BASE}/matches/by-invoice-item/${invoiceItemId}`))
      .data.items,
  match: (items) => flowRequest({ url: `${BASE}/matches`, body: { items } }),
  removeMatch: (matchId) =>
    flowRequest({ url: `${BASE}/matches/${matchId}`, method: "DELETE" }),
  invoicesOfReceipt: async (receiptId, search) =>
    (
      await v2HttpClient.get(`${BASE}/receipts/${receiptId}/invoices`, {
        params: { search: search.trim() || undefined },
      })
    ).data,
  proposal: async (receiptId, invoiceId) =>
    (
      await v2HttpClient.get(
        `${BASE}/receipts/${receiptId}/invoices/${invoiceId}`,
      )
    ).data,
  matchInvoice: (receiptId, invoiceId, items) =>
    flowRequest({
      url: `${BASE}/receipts/${receiptId}/invoices/${invoiceId}`,
      body: { items },
    }),
  removeInvoice: (receiptId, invoiceId) =>
    flowRequest({
      url: `${BASE}/receipts/${receiptId}/invoices/${invoiceId}`,
      method: "DELETE",
    }),
  confirmNoInvoice: (receiptLineIds) =>
    flowRequest({ url: `${BASE}/no-invoice`, body: { receiptLineIds } }),
  revertNoInvoice: (receiptLineIds) =>
    flowRequest({
      url: `${BASE}/no-invoice/revert`,
      body: { receiptLineIds },
    }),
};
