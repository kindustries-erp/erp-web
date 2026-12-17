import { describe, expect, it } from "vitest";
import {
  countRecurrencePeriods,
  defaultRecurrenceUntil,
  formatOpexPeriod,
  toOpexPeriodParam,
} from "./opexPeriod.rule";

describe("opexPeriod.rule", () => {
  it("định dạng kỳ", () => {
    expect(formatOpexPeriod({ year: 2026, month: 3 })).toBe("03/2026");
    expect(toOpexPeriodParam({ year: 2026, month: 3 })).toBe("2026-03");
  });

  it("hạn lặp mặc định +12 tháng và số kỳ trải thêm", () => {
    const from = { year: 2026, month: 11 };
    const until = defaultRecurrenceUntil(from);
    expect(until).toEqual({ year: 2027, month: 11 });
    expect(countRecurrencePeriods(from, until)).toBe(12);
    expect(countRecurrencePeriods(from, { year: 2027, month: 2 })).toBe(3);
    expect(countRecurrencePeriods(from, { year: 2026, month: 5 })).toBe(0);
  });
});
