import { describe, expect, it } from "vitest";
import {
  periodTitle,
  quickPeriods,
  readPeriodScope,
} from "./reconciliationPeriod.rule";

const k = (key: string, vars?: Record<string, unknown>) =>
  [key.replace("drawer.", ""), ...Object.values(vars ?? {})].join(" ");

describe("reconciliationPeriod.rule", () => {
  it("tháng 1: tháng trước là tháng 12 năm trước", () => {
    expect(
      quickPeriods("2027-01").map(({ caption, scope }) => [
        caption,
        scope.dateFrom,
        scope.dateTo,
      ]),
    ).toEqual([
      ["01/2027", "2027-01-01", "2027-01-31"],
      ["12/2026", "2026-12-01", "2026-12-31"],
      ["2027", "2027-01-01", "2027-12-31"],
    ]);
  });

  it("tên kỳ: trọn tháng, trọn năm, khoảng ngày", () => {
    expect(periodTitle("2026-02-01", "2026-02-28", k)).toBe(
      "monthTitle 02/2026",
    );
    expect(periodTitle("2026-01-01", "2026-12-31", k)).toBe("yearTitle 2026");
    expect(periodTitle("2026-07-01", "2026-07-15", k)).toBe(
      "rangeTitle 01/07/2026 15/07/2026",
    );
  });

  it("đọc kỳ trên link; thiếu, sai dạng hoặc ngược thì bỏ", () => {
    const read = (search: string) =>
      readPeriodScope(new URLSearchParams(search));
    expect(read("from=2026-07-01&to=2026-07-31")).toEqual({
      dateFrom: "2026-07-01",
      dateTo: "2026-07-31",
    });
    for (const bad of [
      "",
      "from=2026-07-01",
      "from=x&to=y",
      "from=2026-08-01&to=2026-07-01",
    ]) {
      expect(read(bad)).toBeNull();
    }
  });
});
