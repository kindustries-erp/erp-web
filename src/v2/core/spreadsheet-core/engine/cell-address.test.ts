import { describe, expect, it } from "vitest";
import {
  colIndexToLetters,
  colLettersToIndex,
  formatCellAddress,
  parseCellAddress,
  parseRangeRef,
  shiftFormulaReferences,
} from "./cell-address";

describe("cell-address", () => {
  it("converts column index and letters round-trip", () => {
    expect(colIndexToLetters(0)).toBe("A");
    expect(colIndexToLetters(25)).toBe("Z");
    expect(colIndexToLetters(26)).toBe("AA");
    expect(colLettersToIndex("A")).toBe(0);
    expect(colLettersToIndex("AA")).toBe(26);
  });

  it("parses and formats cell addresses with $ markers", () => {
    expect(parseCellAddress("$B$12")).toEqual({
      row: 11,
      col: 1,
      absCol: true,
      absRow: true,
    });
    expect(formatCellAddress(11, 1, true, false)).toBe("$B12");
  });

  it("parses single, range and cross-sheet references", () => {
    const r = parseRangeRef("'Doanh Thu'!A1:B5");
    expect(r?.sheetName).toBe("Doanh Thu");
    expect(r?.start).toMatchObject({ row: 0, col: 0 });
    expect(r?.end).toMatchObject({ row: 4, col: 1 });
    expect(r?.isRange).toBe(true);
  });

  it("shifts relative references while preserving absolute $ refs", () => {
    expect(shiftFormulaReferences("=SUM(A1:A3)+$B$1+$C2", 2, 1)).toBe(
      "=SUM(B3:B5)+$B$1+$C4",
    );
    expect(shiftFormulaReferences('="A1"&B2', 1, 0)).toBe('="A1"&B3');
  });
});
