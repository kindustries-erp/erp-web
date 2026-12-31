import { describe, expect, it } from "vitest";
import {
  isV2MonthFilter,
  v2PeriodDateRanges,
  withV2MonthFilter,
} from "./v2MonthFilter";

describe("v2MonthFilter", () => {
  it("đặt và nhận ra trọn tháng, giữ khoảng ngày của cột khác", () => {
    const query = withV2MonthFilter(
      { dateRanges: { transDate: { from: "2026-12-05" } } },
      "2026-12",
    );
    expect(query.dateRanges).toEqual({
      transDate: { from: "2026-12-05" },
      periodDate: { from: "2026-12-01", to: "2026-12-31" },
    });
    expect(isV2MonthFilter(query, "2026-12")).toBe(true);
    expect(isV2MonthFilter(query, "2026-11")).toBe(false);
    expect(isV2MonthFilter(query, "2026-12", "transDate")).toBe(false);
    expect(isV2MonthFilter({}, "2026-12")).toBe(false);
  });

  it("từ Tổng quan: theo tháng thì lọc Kỳ trọn tháng, theo quý và năm thì lọc khoảng ngày", () => {
    const range = { from: "2026-12-01", to: "2026-12-26" };
    expect(v2PeriodDateRanges("2026-12", range, "transDate")).toEqual({
      periodDate: { from: "2026-12-01", to: "2026-12-31" },
    });
    for (const period of ["2026-Q4", "2026"]) {
      expect(v2PeriodDateRanges(period, range, "transDate")).toEqual({
        transDate: range,
      });
    }
  });
});
