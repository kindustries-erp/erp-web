import { describe, expect, it } from "vitest";
import { OpexCostGroup } from "@/v2/core/operating-expenses";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import { buildOpexExportPayload } from "./OpexGarageExportDrawer.helper";

const query: V2TableQuery = {
  page: 3,
  pageSize: 50,
  search: "lương",
  sorts: [{ columnKey: "amount", direction: TableSortState.DESC }],
  columnFilters: { categoryKey: ["NHAN_SU"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  summaryKeys: ["amount"],
};

describe("buildOpexExportPayload", () => {
  it("theo kỳ: đổi ngày sang YYYY-MM, kèm nhóm của tab", () => {
    expect(
      buildOpexExportPayload({
        mode: "by-period",
        dateFrom: "2026-10-01",
        dateTo: "2026-12-31",
        filter: { costGroup: OpexCostGroup.COGS },
        tableQuery: query,
      }),
    ).toEqual({
      periodFrom: "2026-10",
      periodTo: "2026-12",
      costGroup: "COGS",
    });
  });

  it("theo filter: lấy bộ lọc bảng, bỏ phân trang và summary_keys", () => {
    const payload = buildOpexExportPayload({
      mode: "by-current-filter",
      dateFrom: "",
      dateTo: "",
      filter: {},
      tableQuery: query,
    });
    expect(payload).toEqual({
      search: "lương",
      sort: "-amount",
      column_filters: JSON.stringify({ categoryKey: ["NHAN_SU"] }),
    });
  });
});
