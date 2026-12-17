import { describe, expect, it } from "vitest";
import {
  currentWeekRange,
  formatShortPeriod,
} from "./garageCashflowPeriod.helper";

describe("currentWeekRange", () => {
  it("thứ Hai và Chủ nhật cùng thuộc một tuần", () => {
    const week = { from: "2026-12-07", to: "2026-12-13" };
    expect(currentWeekRange(new Date(2026, 11, 7))).toEqual(week);
    expect(currentWeekRange(new Date(2026, 11, 13, 23, 59))).toEqual(week);
    expect(formatShortPeriod(week)).toBe("07/12 – 13/12");
  });

  it("tuần vắt qua tháng và năm", () => {
    expect(currentWeekRange(new Date(2027, 0, 1))).toEqual({
      from: "2026-12-28",
      to: "2027-01-03",
    });
  });
});
