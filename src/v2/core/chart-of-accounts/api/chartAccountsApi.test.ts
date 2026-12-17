import { beforeEach, describe, expect, it, vi } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  chartAccountsV2Api,
  toChartAccountPayload,
  toChartAccountsListParams,
} from "./chartAccountsApi";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

const query: V2TableQuery = {
  page: 1,
  pageSize: 20,
  sorts: [{ columnKey: "accountCode", direction: TableSortState.DESC }],
  columnFilters: { isActive: ["false"], accountType: ["ASSET"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
};

describe("chartAccountsApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gửi lọc trạng thái qua isActive, không qua column_filters", () => {
    const params = toChartAccountsListParams(query);
    expect(params.isActive).toBe("false");
    expect(params.sort).toBe("-accountCode");
    expect(JSON.parse(params.column_filters!)).toEqual({
      accountType: ["ASSET"],
    });
  });

  it("chọn cả hai trạng thái thì không lọc", () => {
    const params = toChartAccountsListParams({
      ...query,
      columnFilters: { isActive: ["true", "false"] },
    });
    expect(params.isActive).toBeUndefined();
    expect(params.column_filters).toBeUndefined();
  });

  it("giữ parentId null để bỏ tài khoản mẹ", () => {
    expect(
      toChartAccountPayload({
        accountCode: " 642 ",
        accountName: "Chi phí",
        accountType: "EXPENSE",
        parentId: null,
        description: "",
        isActive: true,
      }),
    ).toMatchObject({ accountCode: "642", parentId: null, description: "" });
  });

  it("đổi phân trang của column-options thành next", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [],
        pagination: { page: 1, pageSize: 20, total: 30, totalPages: 2 },
      },
    });
    const result = await chartAccountsV2Api.columnOptions({
      columnKey: "accountCode",
      search: "",
      pageParam: 1,
    });
    expect(result.next).toBe(2);
  });
});
