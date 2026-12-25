import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  garageInvoiceItemLinkApi,
  garageInvoiceStockApi,
  toInvoiceItemLinkParams,
} from "./garageInvoiceStockApi";

const { get, patch, post } = vi.hoisted(() => ({
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get, patch, post },
}));

const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const query = (over: Record<string, unknown> = {}) =>
  ({
    page: 2,
    pageSize: 500,
    sorts: [],
    columnFilters: {},
    columnSearch: {},
    columnOperators: {},
    dateRanges: {},
    ...over,
  }) as never;

describe("garageInvoiceStockApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("tham số dòng hóa đơn: gộp trạng thái bằng dấu phẩy, giới hạn pageSize 200", () => {
    expect(
      toInvoiceItemLinkParams(
        query({
          search: " 0001234 ",
          columnFilters: { status: ["PENDING", "SHORT"], direction: ["IN"] },
          dateRanges: { invoiceDate: { from: "2026-12-01", to: "2026-12-20" } },
        }),
        "all",
      ),
    ).toEqual({
      page: 2,
      pageSize: 200,
      search: "0001234",
      scope: "all",
      status: "PENDING,SHORT",
      direction: "IN",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-20",
    });
  });

  it("lọc thay thế: chọn một giá trị thì gửi, chọn cả hai thì bỏ", () => {
    const of = (substitute: string[]) =>
      toInvoiceItemLinkParams(query({ columnFilters: { substitute } }), "all")
        .substitute;
    expect(of(["1"])).toBe("1");
    expect(of(["1", "0"])).toBeUndefined();
  });

  it("gợi ý phiếu nhập và hóa đơn bù của phiếu nhập gọi đúng đường dẫn", async () => {
    get.mockResolvedValue({ data: { items: [{ id: "rl-1" }] } });
    expect(
      await garageInvoiceItemLinkApi.offsetCandidates!("line-1", "PT-1"),
    ).toEqual([{ id: "rl-1" }]);
    expect(get).toHaveBeenLastCalledWith(
      `${LEDGER}/links/line-1/offset-candidates`,
      { params: { itemCode: "PT-1" } },
    );
    await garageInvoiceItemLinkApi.receiptOffsets!("receipt-1");
    expect(get).toHaveBeenLastCalledWith(
      `${LEDGER}/links/receipt-offsets/receipt-1`,
    );
  });

  it("chọn cả hai loại hóa đơn thì không gửi direction", () => {
    const params = toInvoiceItemLinkParams(
      query({ columnFilters: { direction: ["IN", "OUT"] } }),
      "garage",
    );
    expect(params.direction).toBeUndefined();
    expect(params.status).toBeUndefined();
  });

  it("listLinks trả dòng, tổng và số đếm theo trạng thái", async () => {
    get.mockResolvedValueOnce({
      data: {
        items: [{ id: "line-1" }],
        pagination: { total: 7 },
        extraData: { statusCounts: { PENDING: 5, POSTED: 2 } },
      },
    });
    const result = await garageInvoiceItemLinkApi.listLinks(query(), "garage");
    expect(get).toHaveBeenCalledWith(
      `${LEDGER}/links`,
      expect.objectContaining({
        params: expect.objectContaining({ scope: "garage" }),
      }),
    );
    expect(result).toEqual({
      items: [{ id: "line-1" }],
      total: 7,
      statusCounts: { PENDING: 5, POSTED: 2 },
    });
  });

  it("setLink gọi PATCH theo id dòng hóa đơn; rescan gọi POST và trả kết quả", async () => {
    patch.mockResolvedValueOnce({ data: {} });
    await garageInvoiceItemLinkApi.setLink("line-1", { ignored: true });
    expect(patch).toHaveBeenCalledWith(`${LEDGER}/links/line-1`, {
      ignored: true,
    });

    post.mockResolvedValueOnce({ data: { invoices: 2, matched: 1 } });
    const range = { dateFrom: "2026-12-01", dateTo: "2026-12-20" };
    expect(await garageInvoiceItemLinkApi.rescan(range)).toEqual({
      invoices: 2,
      matched: 1,
    });
    expect(post).toHaveBeenCalledWith(`${LEDGER}/links/rescan`, range);
  });

  it("tồn và thẻ kho hóa đơn đi endpoint của sổ kho hóa đơn", async () => {
    get.mockResolvedValue({
      data: { items: [], pagination: { total: 0 }, extraData: {} },
    });
    await garageInvoiceStockApi.listBalances(query(), "ALL");
    await garageInvoiceStockApi.listTransactions("PT-001", 1, 20);
    expect(get.mock.calls[0][0]).toBe(`${LEDGER}/balances`);
    expect(get.mock.calls[1][0]).toBe(`${LEDGER}/transactions`);
  });
});
