import { beforeEach, describe, expect, it, vi } from "vitest";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { garageReceiptInvoiceApi as api } from "./garageReceiptInvoiceApi";

const get = vi.hoisted(() => vi.fn());
const flow = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: { get } }));
vi.mock("@/v2/shared/api/flowResult", () => ({ flowRequest: flow }));

const BASE = "/api/v2/goods-receipt-invoices-garage";

describe("garageReceiptInvoiceApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("danh sách chờ: gửi tìm kiếm, khoảng ngày và giữ tổng", async () => {
    const summaries = {
      openAmount: { total: 9, pageSubtotal: 9, cumulative: 9 },
    };
    get.mockResolvedValue({
      data: { items: [], pagination: { total: 3 }, summaries },
    });
    const query = {
      page: 2,
      pageSize: 500,
      search: " PT ",
      dateRanges: { receiptDate: { from: "2026-12-01", to: "2026-12-31" } },
    } as unknown as V2TableQuery;
    await expect(api.pending(query)).resolves.toEqual({
      items: [],
      total: 3,
      summaries,
    });
    expect(get).toHaveBeenCalledWith(`${BASE}/pending`, {
      params: {
        page: 2,
        pageSize: 200,
        search: "PT",
        dateFrom: "2026-12-01",
        dateTo: "2026-12-31",
      },
    });
  });

  it("đọc gợi ý theo dòng hóa đơn, hóa đơn theo phiếu và bảng xếp sẵn", async () => {
    get.mockResolvedValue({ data: { items: [] } });
    await api.candidates({ id: "x1", label: "" });
    await api.invoicesOfReceipt("r1", " 12 ");
    await api.invoicesOfReceipt("r1", " ");
    await api.proposal("r1", "i1");
    expect(get.mock.calls.map((c) => [c[0], c[1]?.params])).toEqual([
      [`${BASE}/candidates`, { invoiceItemId: "x1" }],
      [`${BASE}/receipts/r1/invoices`, { search: "12" }],
      [`${BASE}/receipts/r1/invoices`, { search: undefined }],
      [`${BASE}/receipts/r1/invoices/i1`, undefined],
    ]);
  });

  it("lệnh ghi đi qua flowRequest để có khóa chống ghi trùng", async () => {
    const pair = { linkId: "k1", receiptLineId: "l1", qty: 2 };
    await api.match([pair]);
    await api.removeMatch("m1");
    const item = { receiptLineId: "l1", invoiceItemId: "x1", qty: 2 };
    await api.matchInvoice("r1", "i1", [item]);
    await api.removeInvoice("r1", "i1");
    await api.confirmNoInvoice(["l1"]);
    await api.revertNoInvoice(["l1"]);
    expect(flow.mock.calls.map((c) => c[0])).toEqual([
      { url: `${BASE}/matches`, body: { items: [pair] } },
      { url: `${BASE}/matches/m1`, method: "DELETE" },
      { url: `${BASE}/receipts/r1/invoices/i1`, body: { items: [item] } },
      { url: `${BASE}/receipts/r1/invoices/i1`, method: "DELETE" },
      { url: `${BASE}/no-invoice`, body: { receiptLineIds: ["l1"] } },
      { url: `${BASE}/no-invoice/revert`, body: { receiptLineIds: ["l1"] } },
    ]);
  });
});
