import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { TableSortState } from "@/v2/shared/types/v2-table";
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

  it("bảng kê dòng hàng và gợi ý lọc luôn kèm MST và chiều", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    const scope = { taxCode: "0101", direction: "OUT" } as const;
    await invoiceDrawerApi.partnerLines(scope, {
      page: 1,
      pageSize: 50,
      sorts: [{ columnKey: "totalAmount", direction: TableSortState.DESC }],
      columnFilters: { unit: ["Cái"] },
      columnSearch: {},
      columnOperators: {},
      dateRanges: {},
      search: " lốp ",
      summaryKeys: ["totalAmount"],
    });
    await invoiceDrawerApi.partnerLineOptions(scope, {
      columnKey: "unit",
      search: "",
      pageParam: 2,
      filtersStr: '{"itemCode":["A1"]}',
    });
    expect(http.get.mock.calls).toEqual([
      [
        "/api/v2/invoices/lines",
        {
          params: expect.objectContaining({
            partner_tax_code: "0101",
            direction: "OUT",
            pageSize: 50,
            search: "lốp",
            sort: "-totalAmount",
            column_filters: '{"unit":["Cái"]}',
            summary_keys: "totalAmount",
          }),
        },
      ],
      [
        "/api/v2/invoices/lines/column-options",
        {
          params: expect.objectContaining({
            partner_tax_code: "0101",
            direction: "OUT",
            column: "unit",
            page: 2,
            filters: '{"itemCode":["A1"]}',
          }),
        },
      ],
    ]);
  });

  it("bảng kê theo mặt hàng và phân tích công nợ đọc đúng route, đúng phạm vi", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    const scope = { taxCode: "0101", direction: "IN" } as const;
    await invoiceDrawerApi.partnerItems(scope, {
      page: 2,
      pageSize: 50,
      sorts: [],
      columnFilters: {},
      columnSearch: {},
      columnOperators: {},
      dateRanges: {},
      search: "",
    });
    await invoiceDrawerApi.partnerItemOptions(scope, {
      columnKey: "unit",
      search: "",
      pageParam: 1,
    });
    await invoiceDrawerApi.partnerDebt(scope);
    const params = { partner_tax_code: "0101", direction: "IN" };
    expect(http.get.mock.calls).toEqual([
      [
        "/api/v2/invoices/lines/items",
        { params: expect.objectContaining({ ...params, page: 2 }) },
      ],
      [
        "/api/v2/invoices/lines/items/column-options",
        { params: expect.objectContaining({ ...params, column: "unit" }) },
      ],
      ["/api/v2/invoices/partner-debt-analytics", { params }],
    ]);
  });

  it("đồng bộ một hóa đơn trả cảnh báo", async () => {
    const result = { id: "i1", detailSynced: true, warnings: ["XML"] };
    http.post.mockResolvedValue({ data: { data: result } });
    expect(await invoiceDrawerApi.syncDetail("i1")).toEqual(result);
    expect(http.post.mock.calls[0][0]).toBe("/api/v2/invoices/i1/sync-detail");
  });
});
