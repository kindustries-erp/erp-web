import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceLinkApi } from "./invoiceLinkApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({
    data: {
      items: [
        {
          id: "a",
          direction: "OUT",
          invoiceNo: "1",
          serialNo: "C26T",
          invoiceDate: "2026-12-01",
          buyerName: "Khách A",
          sellerName: "Garage",
          totalAmount: "1100000.00",
        },
        { id: "b", direction: "IN", sellerName: "NCC B", totalAmount: null },
      ],
      pagination: { page: 2, pageSize: 20, total: 22, totalPages: 2 },
    },
  } as never);
});

describe("invoiceLinkApi", () => {
  it("gọi danh sách v2, mới nhất trước; đối tác theo chiều; số tiền ra number", async () => {
    const page = await invoiceLinkApi.list({
      page: 2,
      pageSize: 20,
      search: "30A",
    });
    expect(http.get).toHaveBeenCalledWith("/api/v2/invoices", {
      params: { page: 2, pageSize: 20, sort: "-invoiceDate", search: "30A" },
    });
    expect(page).toEqual({
      items: [
        {
          id: "a",
          direction: "OUT",
          invoiceNo: "1",
          serialNo: "C26T",
          invoiceDate: "2026-12-01",
          partnerName: "Khách A",
          totalAmount: 1_100_000,
        },
        {
          id: "b",
          direction: "IN",
          invoiceNo: null,
          serialNo: null,
          invoiceDate: null,
          partnerName: "NCC B",
          totalAmount: null,
        },
      ],
      total: 22,
      page: 2,
      pageSize: 20,
      totalPages: 2,
    });
  });

  it("khách cá nhân: đối tác là tên người mua", async () => {
    http.get.mockResolvedValueOnce({
      data: {
        items: [
          {
            id: "c",
            direction: "OUT",
            buyerName: null,
            buyerPersonalName: "Nguyễn Văn B",
          },
        ],
        pagination: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
      },
    } as never);
    const page = await invoiceLinkApi.list({ page: 1, pageSize: 20 });
    expect(page.items[0].partnerName).toBe("Nguyễn Văn B");
  });

  it("không tìm thì không gửi search", async () => {
    await invoiceLinkApi.list({ page: 1, pageSize: 20 });
    expect(http.get.mock.calls[0][1]).toEqual({
      params: { page: 1, pageSize: 20, sort: "-invoiceDate" },
    });
  });
});
