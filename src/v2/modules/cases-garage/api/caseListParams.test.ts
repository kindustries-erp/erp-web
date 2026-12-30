import { describe, expect, it } from "vitest";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableSortState, TextFilterOperator } from "@/v2/shared/types/v2-table";
import { GarageCaseStatusGroup } from "@/v2/core/cases-garage";
import { toCaseListParams } from "./caseListParams";

describe("toCaseListParams", () => {
  it("query trống chỉ gửi phân trang", () => {
    const params = toCaseListParams(createInitialQuery({ pageSize: 20 }));
    expect(JSON.parse(JSON.stringify(params))).toEqual({
      page: 1,
      pageSize: 20,
    });
  });

  it("gửi tìm kiếm, sắp xếp, bộ lọc, khoảng ngày và khóa tổng", () => {
    const params = toCaseListParams({
      ...createInitialQuery({ pageSize: 50 }),
      page: 2,
      search: "  PDV  ",
      sorts: [
        { columnKey: "costProgress", direction: TableSortState.DESC },
        { columnKey: "caseCode", direction: TableSortState.ASC },
      ],
      columnFilters: { exclusionRules: ["EXCLUDE_DEBT"] },
      columnSearch: { customer: "an" },
      columnOperators: { revenue: { operator: "gt" as never, value: "1" } },
      dateRanges: { caseDate: { from: "2026-07-01", to: "2026-07-31" } },
      summaryKeys: ["revenue", "cost"],
    });
    expect(params).toEqual({
      page: 2,
      pageSize: 50,
      search: "PDV",
      sort: "-costProgress,caseCode",
      column_filters: '{"exclusionRules":["EXCLUDE_DEBT"]}',
      column_search: '{"customer":"an"}',
      column_operators: '{"revenue":{"operator":"gt","value":"1"}}',
      date_ranges: '{"caseDate":{"from":"2026-07-01","to":"2026-07-31"}}',
      summary_keys: "revenue,cost",
    });
  });

  it("thêm nhóm trạng thái vào bộ lọc, giữ bộ lọc cột khác", () => {
    const query = {
      ...createInitialQuery(),
      columnFilters: { branchName: ["Phổ Quang"] },
    };
    const params = toCaseListParams(query, GarageCaseStatusGroup.QUOTATION);
    expect(JSON.parse(params.column_filters!)).toEqual({
      branchName: ["Phổ Quang"],
      statusTab: ["quotation"],
    });
    expect(query.columnFilters).toEqual({ branchName: ["Phổ Quang"] });
  });

  it("đang lọc cột Trạng thái thì bỏ qua nhóm", () => {
    const params = toCaseListParams(
      { ...createInitialQuery(), columnSearch: { statusName: "kết" } },
      GarageCaseStatusGroup.QUOTATION,
    );
    expect(params.column_filters).toBeUndefined();
  });

  it("điều kiện cũ trừ Phiếu hủy không làm mất nhóm trạng thái", () => {
    const params = toCaseListParams(
      createInitialQuery({
        columnOperators: {
          statusName: {
            operator: TextFilterOperator.NOT_EQUALS,
            value: "Phiếu hủy",
          },
        },
      }),
      GarageCaseStatusGroup.COMPLETED,
    );
    expect(params.column_filters).toBe('{"statusTab":["completed"]}');
    expect(params.column_operators).toBe(
      '{"statusName":{"operator":"not_equals","value":"Phiếu hủy"}}',
    );
  });

  it("gửi caseSource của tab, bỏ trống thì không có khóa", () => {
    const query = createInitialQuery({ pageSize: 20 });
    expect(
      toCaseListParams(query, GarageCaseStatusGroup.ALL, "KGARA_OJ").caseSource,
    ).toBe("KGARA_OJ");
    expect(
      JSON.parse(JSON.stringify(toCaseListParams(query))),
    ).not.toHaveProperty("caseSource");
  });
});
