import { describe, expect, it } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import { toCashflowManagementListParams } from "./cashflowManagementApi";

const query = {
  page: 2,
  pageSize: 20,
  search: "  abc ",
  sorts: [{ columnKey: "transDate", direction: TableSortState.DESC }],
  columnFilters: { linkStatus: ["UNLINKED"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
} as unknown as V2TableQuery;

describe("toCashflowManagementListParams", () => {
  it("gửi nguồn, tài khoản, sort và bộ lọc cột; bỏ khóa rỗng", () => {
    const params = toCashflowManagementListParams(query, {
      sourceType: "BANK",
      bankAccountId: "a1",
    });
    expect(params).toMatchObject({
      page: 2,
      search: "abc",
      sort: "-transDate",
      column_filters: '{"linkStatus":["UNLINKED"]}',
      sourceType: "BANK",
      bankAccountId: "a1",
    });
    expect(params.column_search).toBeUndefined();
    expect(params.cashBookId).toBeUndefined();
  });
});
