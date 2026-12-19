import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceDrawerApi } from "./invoiceDrawerApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));
const http = vi.mocked(v2HttpClient);

describe("invoiceDrawerApi", () => {
  beforeEach(() => vi.resetAllMocks());

  it("bút toán và chứng từ liên kết đọc từ route V2 của hóa đơn", async () => {
    http.get.mockResolvedValue({ data: { data: null } });
    expect(await invoiceDrawerApi.journalEntry("i1")).toBeNull();
    await invoiceDrawerApi.traceability("i1");
    expect(http.get.mock.calls.map(([path]) => path)).toEqual([
      "/api/v2/invoices/i1/journal-entry",
      "/api/v2/invoices/i1/traceability",
    ]);
  });

  it("lọc hóa đơn theo đối tác ở server, có phân trang và chiều", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    await invoiceDrawerApi.partnerInvoices({
      taxCode: "0101",
      direction: "IN",
      page: 2,
      pageSize: 20,
    });
    expect(http.get).toHaveBeenCalledWith("/api/v2/invoices", {
      params: {
        partner_tax_code: "0101",
        direction: "IN",
        page: 2,
        pageSize: 20,
        sort: "-invoiceDate",
      },
    });
  });

  it("đồng bộ một hóa đơn trả cảnh báo", async () => {
    const result = { id: "i1", detailSynced: true, warnings: ["XML"] };
    http.post.mockResolvedValue({ data: { data: result } });
    expect(await invoiceDrawerApi.syncDetail("i1")).toEqual(result);
    expect(http.post.mock.calls[0][0]).toBe("/api/v2/invoices/i1/sync-detail");
  });
});
