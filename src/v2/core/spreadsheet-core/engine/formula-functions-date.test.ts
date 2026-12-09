import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "./workbook-evaluator";

function evalCell(formula: string, cells: Record<string, string> = {}) {
  const sheet: SpreadsheetSheet = {
    id: "s",
    name: "Sheet1",
    rowCount: 10,
    colCount: 5,
    cells: Object.fromEntries(
      Object.entries({ ...cells, E1: formula }).map(([a, raw]) => [a, { raw }]),
    ),
  };
  const cell = evaluateWorkbook([sheet]).s.E1;
  return cell.error ?? cell.value;
}

describe("hàm ngày", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 15, 30));
  });
  afterEach(() => vi.useRealTimers());

  it("YEAR/MONTH/DAY nhận ô ngày dd/mm/yyyy; không tham số là hôm nay", () => {
    const cells = { A1: "28/02/2026" };
    expect(evalCell("=YEAR(A1)", cells)).toBe(2026);
    expect(evalCell("=MONTH(A1)", cells)).toBe(2);
    expect(evalCell("=DAY(A1)", cells)).toBe(28);
    expect(evalCell('=MONTH("2025-07-04")')).toBe(7);
    expect([
      evalCell("=YEAR()"),
      evalCell("=MONTH()"),
      evalCell("=DAY()"),
    ]).toEqual([2026, 12, 9]);
    expect(evalCell("=TODAY()")).toBe("09/12/2026");
  });

  it("DATE chuyển tháng/ngày tràn như Excel", () => {
    expect(evalCell("=DATE(2026, 12, 31)")).toBe("31/12/2026");
    expect(evalCell("=DATE(2026, 13, 1)")).toBe("01/01/2027");
    expect(evalCell("=DATE(2026, 3, 0)")).toBe("28/02/2026");
  });

  it("EDATE kẹp cuối tháng; EOMONTH trả ngày cuối tháng", () => {
    const cells = { A1: "31/01/2026" };
    expect(evalCell("=EDATE(A1, 1)", cells)).toBe("28/02/2026");
    expect(evalCell("=EDATE(A1, -2)", cells)).toBe("30/11/2025");
    expect(evalCell("=EOMONTH(A1, 0)", cells)).toBe("31/01/2026");
    expect(evalCell("=EOMONTH(A1, 1)", cells)).toBe("28/02/2026");
  });

  it("WEEKDAY theo 3 kiểu; ngày sai báo #VALUE!", () => {
    const cells = { A1: "07/12/2026" }; // Thứ Hai
    expect(evalCell("=WEEKDAY(A1)", cells)).toBe(2);
    expect(evalCell("=WEEKDAY(A1, 2)", cells)).toBe(1);
    expect(evalCell("=WEEKDAY(A1, 3)", cells)).toBe(0);
    expect(evalCell('=WEEKDAY("31/02/2026")')).toBe(FormulaErrorCode.VALUE);
    expect(evalCell("=WEEKDAY(A1, 9)", cells)).toBe(FormulaErrorCode.VALUE);
  });

  it("nhận số serial Excel", () => {
    expect(evalCell("=YEAR(46000)")).toBe(2025);
  });
});
