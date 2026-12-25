import { beforeEach, describe, expect, it, vi } from "vitest";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { invoiceDebtsV2Api, toInvoiceDebtsListParams } from "./invoiceDebtsApi";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

const query = (over: Partial<V2TableQuery> = {}): V2TableQuery => ({
  page: 2,
  pageSize: 50,
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  ...over,
});

describe("invoiceDebtsV2Api", () => {
  beforeEach(() => vi.clearAllMocks());

  it("đổi query bảng thành tham số API, bỏ phần trống", () => {
    const params = toInvoiceDebtsListParams(
      query({
        search: "  abc ",
        sorts: [{ columnKey: "maxAgingDays", direction: "desc" }],
        columnFilters: { partnerName: ["A"] },
        summaryKeys: ["totalAmount", "balanceAmount"],
      } as Partial<V2TableQuery>),
      "SUPPLIER",
    );
    expect(params).toMatchObject({
      partner_type: "SUPPLIER",
      page: 2,
      pageSize: 50,
      search: "abc",
      sort: "-maxAgingDays",
      column_filters: '{"partnerName":["A"]}',
      summary_keys: "totalAmount,balanceAmount",
    });
    expect(params.column_search).toBeUndefined();
    expect(params.date_ranges).toBeUndefined();
  });

  it("danh sách gọi route công nợ V2", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    await invoiceDebtsV2Api.list(query(), "CUSTOMER");
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/invoice-debts-finance",
      expect.objectContaining({
        params: expect.objectContaining({ partner_type: "CUSTOMER" }),
      }),
    );
  });

  it("xem gộp gửi group_links=1, không gộp thì không gửi", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    await invoiceDebtsV2Api.list(query(), "SUPPLIER", "", true);
    expect(http.get.mock.calls[0][1].params.group_links).toBe("1");
    await invoiceDebtsV2Api.list(query(), "SUPPLIER");
    expect(http.get.mock.calls[1][1].params.group_links).toBeUndefined();
  });

  it("column-options trả kiểu bảng cần (items, total, next)", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [{ label: "A", value: "A" }],
        pagination: { total: 3, next: 2 },
      },
    });
    const result = await invoiceDebtsV2Api.options(
      { columnKey: "partnerName", search: "", pageParam: 1 },
      "SUPPLIER",
    );
    expect(result).toEqual({
      items: [{ label: "A", value: "A" }],
      total: 3,
      next: 2,
    });
    expect(http.get.mock.calls[0][1].params).toMatchObject({
      partner_type: "SUPPLIER",
      column: "partnerName",
    });
  });

  it("chi tiết đối tác: phải trả đọc hóa đơn mua vào theo MST", async () => {
    http.get.mockResolvedValue({ data: {} });
    const scope = { taxCode: "0101", partnerType: "SUPPLIER" as const };
    await invoiceDebtsV2Api.partnerDebt(scope);
    expect(http.get).toHaveBeenLastCalledWith(
      "/api/v2/invoices/partner-debt-analytics",
      { params: { partner_tax_code: "0101", direction: "IN" } },
    );
    await invoiceDebtsV2Api.partnerInvoices(scope, 2, 20);
    expect(http.get).toHaveBeenLastCalledWith("/api/v2/invoices", {
      params: {
        partner_tax_code: "0101",
        direction: "IN",
        page: 2,
        pageSize: 20,
        sort: "-invoiceDate",
      },
    });
  });
});

describe("công nợ theo sổ cái", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lọc Y gửi invoice_flag, chọn Tất cả thì không gửi", () => {
    expect(
      toInvoiceDebtsListParams(query(), "SUPPLIER", "0").invoice_flag,
    ).toBe("0");
    expect(
      toInvoiceDebtsListParams(query(), "SUPPLIER").invoice_flag,
    ).toBeUndefined();
  });

  it("sổ chi tiết gọi route ledger-lines theo khóa đối tác", async () => {
    http.get.mockResolvedValue({ data: { items: [] } });
    await invoiceDebtsV2Api.ledgerLines(
      { partnerKey: "UNASSIGNED", partnerType: "CUSTOMER", invoiceFlag: "" },
      2,
      20,
    );
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/invoice-debts-finance/ledger-lines",
      {
        params: {
          partner_type: "CUSTOMER",
          partner_key: "UNASSIGNED",
          invoice_flag: undefined,
          page: 2,
          pageSize: 20,
        },
      },
    );
  });
});
