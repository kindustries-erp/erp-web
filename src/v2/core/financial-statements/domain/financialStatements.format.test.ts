import { describe, expect, it } from "vitest";
import {
  formatStatementAmount,
  periodRange,
  statementDiffOf,
  statementYearOptions,
} from "./financialStatements.format";

describe("financialStatements.format", () => {
  it("số âm trong ngoặc, 0 để trống", () => {
    expect(formatStatementAmount(-1500)).toMatch(/^\(1.500\)$/);
    expect(formatStatementAmount(0)).toBe("");
    expect(formatStatementAmount(undefined)).toBe("");
    expect(statementYearOptions(2026, 2)).toEqual([2026, 2025]);
  });

  it("kỳ cả năm và một tháng (tháng 2 năm nhuận)", () => {
    expect(periodRange(2026, 0)).toEqual({
      dateFrom: "2026-01-01",
      dateTo: "2026-12-31",
    });
    expect(periodRange(2028, 2)).toEqual({
      dateFrom: "2028-02-01",
      dateTo: "2028-02-29",
    });
  });

  it("dòng DIFF khác 0 ở đầu năm hoặc tháng bất kỳ là lệch", () => {
    const zero = Array.from({ length: 12 }, () => 0);
    expect(statementDiffOf([{ code: "DIFF", months: zero, opening: 0 }])).toBe(
      false,
    );
    expect(
      statementDiffOf([{ code: "DIFF", months: zero, opening: 1000 }]),
    ).toBe(true);
    expect(statementDiffOf([{ code: "270", months: zero }])).toBe(false);
  });
});
