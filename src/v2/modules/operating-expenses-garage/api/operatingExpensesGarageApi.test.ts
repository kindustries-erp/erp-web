import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  OpexCostGroup,
  OpexRecurrenceScope,
  type OperatingExpenseFormValue,
} from "@/v2/core/operating-expenses";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import {
  OPEX_GARAGE_BASE,
  operatingExpensesGarageApi as api,
  toOpexGarageApplyRecurringPayload,
  toOpexGarageListParams,
  toOpexGaragePayload,
} from "./operatingExpensesGarageApi";

const query: V2TableQuery = {
  page: 1,
  pageSize: 20,
  search: " ",
  sorts: [{ columnKey: "periodStart", direction: TableSortState.DESC }],
  columnFilters: { categoryKey: ["NHAN_SU"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  summaryKeys: ["amount", "ojAmount"],
};

const form: OperatingExpenseFormValue = {
  periodYear: 2026,
  periodMonth: 11,
  categoryKey: "NHAN_SU",
  categoryName: "  Lương T11 ",
  amount: "1500000",
  ojAmount: "",
  note: " ",
  recurring: false,
  recurrenceUntilYear: 2027,
  recurrenceUntilMonth: 3,
  branchIds: [],
};

describe("operatingExpensesGarageApi", () => {
  beforeEach(() => Object.values(http).forEach((f) => f.mockReset()));

  it("map query bảng và bộ lọc ngoài bảng sang tham số list", () => {
    expect(
      toOpexGarageListParams(query, {
        costGroup: OpexCostGroup.COGS,
        periodFrom: "2026-01",
      }),
    ).toEqual({
      page: 1,
      pageSize: 20,
      search: undefined,
      sort: "-periodStart",
      column_filters: JSON.stringify({ categoryKey: ["NHAN_SU"] }),
      column_search: undefined,
      column_operators: undefined,
      date_ranges: undefined,
      summary_keys: "amount,ojAmount",
      costGroup: "COGS",
      periodFrom: "2026-01",
      periodTo: undefined,
    });
  });

  it("form → payload: OJ trống là 0, không lặp thì xóa hạn, bỏ chi nhánh rỗng", () => {
    expect(toOpexGaragePayload(form)).toEqual({
      periodYear: 2026,
      periodMonth: 11,
      categoryKey: "NHAN_SU",
      categoryName: "Lương T11",
      amount: "1500000",
      ojAmount: "0",
      note: null,
      recurrenceType: null,
      recurrenceUntilYear: null,
      recurrenceUntilMonth: null,
      branchIds: undefined,
    });
    const recurring = toOpexGarageApplyRecurringPayload(
      { ...form, recurring: true, branchIds: ["b1"] },
      OpexRecurrenceScope.THIS_AND_FUTURE,
    );
    expect(recurring).toMatchObject({
      scope: "this_and_future",
      recurrenceType: "monthly",
      recurrenceUntilYear: 2027,
      branchIds: ["b1"],
    });
    expect(recurring).not.toHaveProperty("periodYear");
  });

  it("list đọc items, pagination.total và summaries", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [{ id: "1" }],
        pagination: { total: 7 },
        summaries: { amount: { total: 10, pageSubtotal: 10, cumulative: 10 } },
      },
    });
    const res = await api.list(query, {});
    expect(http.get).toHaveBeenCalledWith(OPEX_GARAGE_BASE, expect.anything());
    expect(res.total).toBe(7);
    expect(res.summaries?.amount?.total).toBe(10);
  });

  it("get/create/update bóc envelope data; remove gọi DELETE", async () => {
    http.get.mockResolvedValue({ data: { data: { id: "x" } } });
    http.post.mockResolvedValue({ data: { data: { id: "y" } } });
    http.patch.mockResolvedValue({ data: { data: { id: "z" } } });
    expect((await api.get("x")).id).toBe("x");
    expect((await api.create(form)).id).toBe("y");
    expect((await api.update("z", form)).id).toBe("z");
    await api.remove("z");
    expect(http.delete).toHaveBeenCalledWith(`${OPEX_GARAGE_BASE}/z`);
  });

  it("apply-recurring gửi scope đúng route", async () => {
    http.post.mockResolvedValue({
      data: { data: { updated: 1, created: 3, total: 4 } },
    });
    const res = await api.applyRecurring("a", OpexRecurrenceScope.THIS, form);
    expect(http.post.mock.calls[0][0]).toBe(
      `${OPEX_GARAGE_BASE}/a/apply-recurring`,
    );
    expect(http.post.mock.calls[0][1].scope).toBe("this");
    expect(res.created).toBe(3);
  });
});
