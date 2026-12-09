import { describe, expect, it } from "vitest";
import { createDefaultSheet } from "../../../hooks/spreadsheetState.helper";
import {
  clampCell,
  findHighlight,
  rangeCellDecor,
} from "./spreadsheetGrid.helper";

describe("spreadsheetGrid.helper", () => {
  it("finds the highlight covering a cell, whatever the range direction", () => {
    const hl = [
      {
        color: "#0a0",
        range: { start: { row: 3, col: 2 }, end: { row: 1, col: 0 } },
      },
    ];
    expect(findHighlight(hl, 2, 1)?.color).toBe("#0a0");
    expect(findHighlight(hl, 4, 1)).toBeUndefined();
  });

  it("clamps coordinates to the sheet bounds", () => {
    const sheet = createDefaultSheet(1);
    expect(clampCell(sheet, -1, -5)).toEqual({ row: 0, col: 0 });
    expect(clampCell(sheet, 10_000, 10_000)).toEqual({
      row: sheet.rowCount - 1,
      col: sheet.colCount - 1,
    });
  });

  it("decorates only multi-cell ranges, with edges on the outer sides", () => {
    const range = { minRow: 0, maxRow: 1, minCol: 0, maxCol: 1 };
    const topLeft = rangeCellDecor(0, 0, range, "red");
    expect(topLeft.inRange).toBe(true);
    expect(topLeft.shadow).toBe("inset 0 1px 0 0 red, inset 1px 0 0 0 red");
    expect(rangeCellDecor(1, 1, range, "red").shadow).toBe(
      "inset -1px 0 0 0 red, inset 0 -1px 0 0 red",
    );
    expect(rangeCellDecor(2, 2, range, "red")).toEqual({ inRange: false });
    const single = { minRow: 3, maxRow: 3, minCol: 3, maxCol: 3 };
    expect(rangeCellDecor(3, 3, single, "red")).toEqual({ inRange: false });
  });
});
