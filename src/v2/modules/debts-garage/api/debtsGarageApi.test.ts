import { beforeEach, describe, expect, it, vi } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import {
  DEBTS_GARAGE_BASE,
  debtPath,
  debtsGarageApi as api,
  toDebtFilterParams,
  toDebtHorizonParams,
  toDebtListParams,
} from "./debtsGarageApi";
import { debtsGarageExportApi } from "./debtsGarageExportApi";

const query: V2TableQuery = {
  page: 2,
  pageSize: 50,
  search: "  30A ",
  sorts: [{ columnKey: "balanceAmount", direction: TableSortState.DESC }],
  columnFilters: { licensePlates: ["30A12345"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  summaryKeys: ["balanceAmount", "balanceAmount", "paidAmount"],
};
const filter = { groupBy: "customer" as const, scope: "outstanding" as const };
const page = {
  page: 1,
  pageSize: 50,
  total: 7,
  totalPages: 1,
  next: null,
  previous: null,
};

beforeEach(() => {
  http.get.mockReset();
  http.post.mockReset();
});

describe("tham số", () => {
  it("list: phân trang, tìm kiếm, sắp, lọc cột, cách gộp, summary_keys không trùng", () => {
    expect(toDebtListParams(query, filter)).toEqual({
      page: 2,
      pageSize: 50,
      search: "30A",
      sort: "-balanceAmount",
      column_filters: JSON.stringify({ licensePlates: ["30A12345"] }),
      column_search: undefined,
      column_operators: undefined,
      date_ranges: undefined,
      groupBy: "customer",
      scope: "outstanding",
      summary_keys: "balanceAmount,paidAmount",
    });
  });

  it("bộ lọc xuất Excel không có phân trang", () => {
    const p = toDebtFilterParams(query, { groupBy: "vehicle" });
    expect(p).not.toHaveProperty("page");
    expect(p).not.toHaveProperty("pageSize");
    expect(p.groupBy).toBe("vehicle");
  });

  it("mốc thời gian: một cột sắp, chiều ASC/DESC", () => {
    expect(toDebtHorizonParams(query, "vehicle")).toMatchObject({
      sortBy: "balanceAmount",
      sortOrder: "DESC",
      groupBy: "vehicle",
      search: "30A",
    });
    expect(toDebtHorizonParams({ ...query, sorts: [] }, "party")).toMatchObject(
      { sortBy: undefined, sortOrder: undefined },
    );
  });

  it("phải thu đọc customers, phải trả đọc suppliers", () => {
    expect(debtPath("RECEIVABLE")).toBe(`${DEBTS_GARAGE_BASE}/customers`);
    expect(debtPath("PAYABLE")).toBe(`${DEBTS_GARAGE_BASE}/suppliers`);
  });
});

describe("debtsGarageApi", () => {
  it("list trả items, total, summaries", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [{ groupKey: "A" }],
        pagination: page,
        summaries: { balanceAmount: null },
      },
    });
    const r = await api.list("PAYABLE", query, filter);
    expect(http.get).toHaveBeenCalledWith(`${DEBTS_GARAGE_BASE}/suppliers`, {
      params: toDebtListParams(query, filter),
    });
    expect(r).toEqual({
      items: [{ groupKey: "A" }],
      total: 7,
      summaries: { balanceAmount: null },
    });
  });

  it("gợi ý cột gửi kèm cách gộp và phạm vi", async () => {
    http.get.mockResolvedValue({ data: { items: [], pagination: page } });
    await api.options(
      "RECEIVABLE",
      { columnKey: "groupLabel", search: "an", pageParam: 1 },
      filter,
    );
    expect(http.get).toHaveBeenCalledWith(
      `${DEBTS_GARAGE_BASE}/customers/column-options`,
      {
        params: expect.objectContaining({
          column: "groupLabel",
          groupBy: "customer",
          scope: "outstanding",
        }),
      },
    );
  });

  it("chi tiết nhóm gửi groupKey, trả extra", async () => {
    const extraData = { group: { groupKey: "MAIN|KH1" }, breakdown: [] };
    http.get.mockResolvedValue({
      data: { items: [], pagination: page, extraData },
    });
    const r = await api.cases("RECEIVABLE", "MAIN|KH1", query, filter);
    expect(http.get.mock.calls[0][0]).toBe(
      `${DEBTS_GARAGE_BASE}/customers/cases`,
    );
    expect(http.get.mock.calls[0][1].params.groupKey).toBe("MAIN|KH1");
    expect(r.extra).toBe(extraData);
  });

  it("chi tiết nhóm: 404 (không có nợ ở chiều này) thành rỗng, lỗi khác ném ra", async () => {
    http.get.mockRejectedValueOnce({ response: { status: 404 } });
    await expect(api.cases("PAYABLE", "30A1", query, filter)).resolves.toEqual({
      items: [],
      total: 0,
      extra: null,
    });
    http.get.mockRejectedValueOnce({ response: { status: 500 } });
    await expect(api.cases("PAYABLE", "30A1", query, filter)).rejects.toEqual({
      response: { status: 500 },
    });
  });

  it("analytics theo cách gộp; mốc thời gian trả summary", async () => {
    http.get.mockResolvedValueOnce({ data: { summary: {} } });
    await api.analytics("party");
    expect(http.get).toHaveBeenLastCalledWith(`${DEBTS_GARAGE_BASE}/overview`, {
      params: { groupBy: "party" },
    });

    const summary = { horizon: "overdue31To60" };
    http.get.mockResolvedValueOnce({
      data: { items: [], pagination: page, extraData: { summary } },
    });
    const r = await api.horizonCases("overdue31To60", query, "vehicle");
    expect(http.get.mock.calls[1][0]).toBe(
      `${DEBTS_GARAGE_BASE}/overview/time-horizons/overdue31To60/cases`,
    );
    expect(r.summary).toBe(summary);
    expect(r.total).toBe(7);
  });

  it("phiếu thu/chi vượt gọi đúng loại, sắp theo một cột", async () => {
    const summary = { kind: "over-paid" };
    http.get.mockResolvedValueOnce({
      data: { items: [], pagination: { total: 8 }, extraData: { summary } },
    });
    const r = await api.excessCases("over-paid", {
      ...query,
      sorts: [{ columnKey: "excessAmount", direction: TableSortState.ASC }],
    });
    const [url, config] = http.get.mock.lastCall!;
    expect(url).toBe(`${DEBTS_GARAGE_BASE}/overview/excess/over-paid/cases`);
    expect(config.params).toMatchObject({
      sortBy: "excessAmount",
      sortOrder: "ASC",
      groupBy: undefined,
    });
    expect(r).toEqual({ items: [], total: 8, summary });
  });

  it("xuất Excel theo loại file", async () => {
    http.post.mockResolvedValue({ data: { jobId: "j1" } });
    await debtsGarageExportApi("all").startBackgroundExport({
      groupBy: "vehicle",
    });
    expect(http.post).toHaveBeenCalledWith(`${DEBTS_GARAGE_BASE}/export/all`, {
      groupBy: "vehicle",
    });
  });
});
