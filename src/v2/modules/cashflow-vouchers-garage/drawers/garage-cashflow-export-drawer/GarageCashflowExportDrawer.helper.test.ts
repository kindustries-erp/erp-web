import { describe, expect, it } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import { buildCashflowExportPayload } from "./GarageCashflowExportDrawer.helper";

const query: V2TableQuery = {
  page: 3,
  pageSize: 50,
  search: "PT-",
  sorts: [{ columnKey: "transDate", direction: TableSortState.DESC }],
  columnFilters: { voucherType: ["RECEIPT"] },
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
  summaryKeys: ["receiptAmount"],
};

describe("buildCashflowExportPayload", () => {
  it("theo kỳ: khoảng ngày + bộ lọc tab, bỏ bộ lọc bảng", () => {
    expect(
      buildCashflowExportPayload({
        mode: "by-period",
        dateFrom: "2026-11-01",
        dateTo: "2026-11-30",
        filter: { status: "EXPECTED" },
        tableQuery: query,
      }),
    ).toEqual({
      status: "EXPECTED",
      date_from: "2026-11-01",
      date_to: "2026-11-30",
    });
  });

  it("theo filter hiện tại: giữ lọc bảng và tab, bỏ phân trang và tổng", () => {
    const body = buildCashflowExportPayload({
      mode: "by-current-filter",
      dateFrom: "",
      dateTo: "",
      filter: { status: "EXPECTED" },
      tableQuery: query,
    });
    expect(body).toMatchObject({
      search: "PT-",
      sort: "-transDate",
      status: "EXPECTED",
      column_filters: JSON.stringify({ voucherType: ["RECEIPT"] }),
    });
    expect(body).not.toHaveProperty("page");
    expect(body).not.toHaveProperty("pageSize");
    expect(body).not.toHaveProperty("summary_keys");
  });
});
