import { beforeEach, describe, expect, it, vi } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  request: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import {
  GARAGE_CASHFLOW_BASE,
  garageCashflowApi as api,
  toGarageCashflowListParams,
} from "./garageCashflowApi";

const query: V2TableQuery = {
  page: 2,
  pageSize: 20,
  search: " 51A ",
  sorts: [{ columnKey: "transDate", direction: TableSortState.DESC }],
  columnFilters: { paymentMethod: ["Tiền mặt"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  summaryKeys: ["amount"],
};

describe("garageCashflowApi", () => {
  beforeEach(() => Object.values(http).forEach((f) => f.mockReset()));

  it("map query bảng và bộ lọc tab/kỳ sang tham số list", () => {
    expect(
      toGarageCashflowListParams(query, {
        voucherType: "RECEIPT",
        status: "EXPECTED",
        overdueBucket: "D1_30",
        dateFrom: "2026-11-01",
      }),
    ).toEqual({
      page: 2,
      pageSize: 20,
      search: "51A",
      sort: "-transDate",
      column_filters: JSON.stringify({ paymentMethod: ["Tiền mặt"] }),
      column_search: undefined,
      column_operators: undefined,
      date_ranges: undefined,
      summary_keys: "amount",
      voucherType: "RECEIPT",
      status: "EXPECTED",
      overdueBucket: "D1_30",
      date_from: "2026-11-01",
      date_to: undefined,
    });
  });

  it("list đọc items, pagination.total, summaries", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [{ id: "1" }],
        pagination: { total: 9 },
        summaries: { amount: { total: 5, pageSubtotal: 5, cumulative: 5 } },
      },
    });
    const res = await api.list(query, {});
    expect(http.get.mock.calls[0][0]).toBe(GARAGE_CASHFLOW_BASE);
    expect(res.total).toBe(9);
    expect(res.summaries?.amount?.total).toBe(5);
  });

  it("chi tiết, phân bổ, dashboard trả thẳng dữ liệu (không bọc data)", async () => {
    http.get
      .mockResolvedValueOnce({ data: { id: "v1" } })
      .mockResolvedValueOnce({ data: [{ id: "a1" }] })
      .mockResolvedValueOnce({
        data: { metrics: { voucherCount: 3 }, sections: {} },
      });
    expect((await api.get("v1")).id).toBe("v1");
    expect((await api.allocations("v1"))[0].id).toBe("a1");
    expect(http.get.mock.calls[1][0]).toBe(
      `${GARAGE_CASHFLOW_BASE}/v1/allocations`,
    );
    expect((await api.dashboard("2026-11-01", "")).voucherCount).toBe(3);
    expect(http.get.mock.calls[2][1].params).toEqual({
      date_from: "2026-11-01",
      date_to: undefined,
    });
  });

  it("tổng quan đọc thêm 12 tháng; API cũ thiếu thì bỏ trống", async () => {
    const months = [{ month: "2026-12", cashIn: 9, cashOut: 4 }];
    http.get
      .mockResolvedValueOnce({ data: { metrics: {}, sections: { months } } })
      .mockResolvedValueOnce({ data: { metrics: {} } });
    expect((await api.dashboard()).months).toEqual(months);
    expect((await api.dashboard()).months).toBeUndefined();
  });

  it("lệnh ghi đi đúng route, có khóa chống ghi trùng, trả FlowResult", async () => {
    const result = { data: { id: "v1" }, balances: [], issues: [] };
    http.request.mockResolvedValue({ data: result });
    const created = await api.create({
      voucherType: "RECEIPT",
      amount: 1,
      transDate: "2026-11-20",
    });
    await api.update("v1", { amount: 2 });
    await api.changeStatus("v1", "PAID");
    await api.cancel("v1");
    await api.cancel("v1", true);
    expect(created).toEqual(result);
    const sent = http.request.mock.calls.map(([config]) => config);
    expect(sent.map((c) => `${c.method} ${c.url}`)).toEqual([
      `POST ${GARAGE_CASHFLOW_BASE}`,
      `PATCH ${GARAGE_CASHFLOW_BASE}/v1`,
      `POST ${GARAGE_CASHFLOW_BASE}/v1/status`,
      `POST ${GARAGE_CASHFLOW_BASE}/v1/cancel`,
      `POST ${GARAGE_CASHFLOW_BASE}/v1/cancel`,
    ]);
    expect(sent[2].data).toEqual({ status: "PAID" });
    expect(sent[3].data).toEqual({});
    expect(sent[4].data).toEqual({ dryRun: true });
    expect(sent.every((c) => c.headers["Idempotency-Key"])).toBe(true);
  });

  it("gợi ý đối tượng: bỏ khoảng trắng, chuỗi rỗng không gửi search, kèm limit", async () => {
    http.get.mockResolvedValue({ data: [{ id: "p1", name: "NCC A" }] });
    expect(await api.partners("  anh tú ")).toEqual([
      { id: "p1", name: "NCC A" },
    ]);
    expect(http.get).toHaveBeenLastCalledWith(
      `${GARAGE_CASHFLOW_BASE}/partners`,
      { params: { search: "anh tú", limit: 8 } },
    );
    await api.partners("", 5);
    expect(http.get).toHaveBeenLastCalledWith(
      `${GARAGE_CASHFLOW_BASE}/partners`,
      { params: { search: undefined, limit: 5 } },
    );
  });
});
