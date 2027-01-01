import { describe, expect, it } from "vitest";
import {
  currentWeekRange,
  formatShortPeriod,
  resolveComparePeriod,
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

describe("resolveComparePeriod", () => {
  const now = new Date(2026, 11, 30);
  const compare = (from: string, to: string) => {
    const r = resolveComparePeriod({ from, to }, now);
    return r && [r.compareFrom, r.compareTo];
  };

  it("trọn tháng đã qua so trọn tháng trước", () => {
    expect(compare("2026-11-01", "2026-11-30")).toEqual([
      "2026-10-01",
      "2026-10-31",
    ]);
  });

  it("tháng đang chạy so cùng số ngày đầu tháng trước", () => {
    expect(compare("2026-12-01", "2026-12-31")).toEqual([
      "2026-11-01",
      "2026-11-30",
    ]);
    expect(
      resolveComparePeriod(
        { from: "2026-12-01", to: "2026-12-31" },
        new Date(2026, 11, 10),
      )?.compareTo,
    ).toBe("2026-11-10");
  });

  it("khoảng khác so khoảng liền trước cùng số ngày", () => {
    expect(compare("2026-12-07", "2026-12-13")).toEqual([
      "2026-11-30",
      "2026-12-06",
    ]);
    expect(compare("2026-12-28", "2027-01-03")).toEqual([
      "2026-12-21",
      "2026-12-23",
    ]);
  });

  it("thiếu một đầu thì không so", () => {
    expect(resolveComparePeriod({ from: "2026-12-01" }, now)).toBeNull();
  });
});
