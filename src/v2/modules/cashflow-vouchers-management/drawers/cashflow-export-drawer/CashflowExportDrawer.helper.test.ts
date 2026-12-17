import { describe, expect, it } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  buildCashflowExportBaseQuery,
  toExportAccounts,
} from "./CashflowExportDrawer.helper";

const query = {
  page: 3,
  pageSize: 50,
  search: " abc ",
  sorts: [{ columnKey: "transDate", direction: TableSortState.DESC }],
  columnFilters: { linkStatus: ["UNLINKED"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
} as unknown as V2TableQuery;

describe("buildCashflowExportBaseQuery", () => {
  it("giữ tìm kiếm, cột lọc, sort, tài khoản và bỏ phân trang", () => {
    const base = buildCashflowExportBaseQuery(query, "BANK", "acc1");
    expect(base).toMatchObject({
      search: "abc",
      sort: "-transDate",
      sourceType: "BANK",
      bankAccountId: "acc1",
    });
    expect(base.column_filters).toBe('{"linkStatus":["UNLINKED"]}');
    expect(base.page).toBeUndefined();
    expect(base.pageSize).toBeUndefined();
  });

  it("chưa có query của bảng thì chỉ gửi nguồn và tài khoản", () => {
    expect(buildCashflowExportBaseQuery(null, "CASH", "cb1")).toEqual({
      sourceType: "CASH",
      cashBookId: "cb1",
    });
    expect(buildCashflowExportBaseQuery(null, "CASH", null)).toEqual({
      sourceType: "CASH",
    });
  });
});

describe("toExportAccounts", () => {
  it("giữ mã NH và số tài khoản, sổ quỹ chỉ có tên", () => {
    expect(
      toExportAccounts([
        { id: "a", bankCode: "VCB", accountNumber: "1", accountName: "A" },
        { id: "c", name: "Quỹ 1" },
      ]),
    ).toEqual([
      { id: "a", bankCode: "VCB", accountNumber: "1", accountName: "A" },
      { id: "c", name: "Quỹ 1" },
    ]);
  });
});
