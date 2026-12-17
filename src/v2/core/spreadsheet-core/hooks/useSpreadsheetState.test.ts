import { SpreadsheetBorderLineStyle, SpreadsheetBorderPreset } from "../model";
import { describe, expect, it } from "vitest";
import { evaluateWorkbook } from "../model";
import {
  applyBorderToRange,
  applyStyleToRange,
  computeSelectionStats,
  createDefaultSheet,
  sortSheetByColumn,
  updateCellInSheet,
} from "./spreadsheetState.helper";

describe("spreadsheetState.helper", () => {
  it("parses VN/US numbers on updateCellInSheet and computes selection stats", () => {
    let sheet = createDefaultSheet(1);
    sheet = updateCellInSheet(sheet, "A1", "1.234.567,5");
    sheet = updateCellInSheet(sheet, "A2", "1,000.5");
    sheet = updateCellInSheet(sheet, "A3", "=SUM(A1:A2)");

    const evalMap = evaluateWorkbook([sheet])[sheet.id];
    expect(evalMap.A3.value).toBe(1235568);

    const stats = computeSelectionStats(
      { start: { row: 0, col: 0 }, end: { row: 1, col: 0 } },
      evalMap,
    );
    expect(stats.sum).toBe(1235568);
    expect(stats.numericCount).toBe(2);
  });

  it("applies style, border and sorts rows by column", () => {
    let sheet = createDefaultSheet(1);
    sheet = updateCellInSheet(sheet, "A1", "200");
    sheet = updateCellInSheet(sheet, "A2", "50");
    sheet = applyStyleToRange(
      sheet,
      { start: { row: 0, col: 0 }, end: { row: 0, col: 0 } },
      { bold: true },
    );
    sheet = applyBorderToRange(
      sheet,
      { start: { row: 0, col: 0 }, end: { row: 1, col: 0 } },
      SpreadsheetBorderPreset.OUTER,
    );

    expect(sheet.cells.A1.style?.bold).toBe(true);
    expect(sheet.cells.A1.style?.border?.top?.style).toBe(
      SpreadsheetBorderLineStyle.THIN,
    );
    expect(sheet.cells.A2.style?.border?.bottom?.style).toBe(
      SpreadsheetBorderLineStyle.THIN,
    );

    const evalMap = evaluateWorkbook([sheet])[sheet.id];
    const sorted = sortSheetByColumn(sheet, 0, "asc", evalMap);
    expect(sorted.cells.A1.raw).toBe("50");
    expect(sorted.cells.A2.raw).toBe("200");
  });
});
