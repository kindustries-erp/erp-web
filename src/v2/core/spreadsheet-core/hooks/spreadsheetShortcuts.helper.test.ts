import { describe, expect, it } from "vitest";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "./spreadsheetState.helper";
import {
  buildAutoSumForCell,
  fillDownSelection,
  fillRightSelection,
  findJumpTarget,
  findSelectAllRange,
} from "./spreadsheetShortcuts.helper";

describe("spreadsheetShortcuts.helper", () => {
  it("fills down (Ctrl+D) and fills right (Ctrl+R) while shifting relative formulas", () => {
    let sheet = createDefaultSheet(1);
    sheet = updateCellInSheet(sheet, "A1", "10");
    sheet = updateCellInSheet(sheet, "A2", "20");
    sheet = updateCellInSheet(sheet, "B1", "30");
    sheet = updateCellInSheet(sheet, "B2", "40");
    sheet = updateCellInSheet(sheet, "A3", "=SUM(A1:A2)");

    const filledRight = fillRightSelection(sheet, {
      start: { row: 2, col: 0 },
      end: { row: 2, col: 1 },
    });
    expect(filledRight.cells.B3.raw).toBe("=SUM(B1:B2)");

    const filledDownSingle = fillDownSelection(sheet, {
      start: { row: 1, col: 2 },
      end: { row: 1, col: 2 },
    });
    // C1 is empty, test filling C2 from C1 when C1 has value
    const s2 = updateCellInSheet(filledDownSingle, "C1", "=A1+B1");
    const filledDown2 = fillDownSelection(s2, {
      start: { row: 0, col: 2 },
      end: { row: 1, col: 2 },
    });
    expect(filledDown2.cells.C2.raw).toBe("=A2+B2");
  });

  it("jumps to data boundaries with Ctrl+Arrow and builds AutoSum", () => {
    let sheet = createDefaultSheet(1);
    sheet = updateCellInSheet(sheet, "A1", "100");
    sheet = updateCellInSheet(sheet, "A2", "200");
    sheet = updateCellInSheet(sheet, "A3", "300");
    sheet = updateCellInSheet(sheet, "A7", "700");

    // From A1 (filled) down -> stops at A3 (last consecutive)
    expect(findJumpTarget(sheet, { row: 0, col: 0 }, 1, 0)).toEqual({
      row: 2,
      col: 0,
    });
    // From A3 down (next A4 is empty) -> jumps to A7 (next filled)
    expect(findJumpTarget(sheet, { row: 2, col: 0 }, 1, 0)).toEqual({
      row: 6,
      col: 0,
    });
    // AutoSum at A4 -> =SUM(A1:A3)
    expect(buildAutoSumForCell(sheet, { row: 3, col: 0 })).toBe("=SUM(A1:A3)");
    // Ctrl+A from A1 -> A1:A3
    expect(
      findSelectAllRange(sheet, {
        start: { row: 0, col: 0 },
        end: { row: 0, col: 0 },
      }),
    ).toEqual({ start: { row: 0, col: 0 }, end: { row: 2, col: 0 } });
  });
  it("Alt+= sinh SUBTOTAL(109) khi sheet đang lọc, SUM khi không lọc", () => {
    let sheet = createDefaultSheet(1);
    sheet = updateCellInSheet(sheet, "A1", "Nhóm");
    sheet = updateCellInSheet(sheet, "A2", "10");
    sheet = updateCellInSheet(sheet, "A3", "20");
    expect(buildAutoSumForCell(sheet, { row: 3, col: 0 })).toBe("=SUM(A1:A3)");
    const filtered = { ...sheet, filterRow: 0, columnFilters: { "0": ["10"] } };
    expect(buildAutoSumForCell(filtered, { row: 3, col: 0 })).toBe(
      "=SUBTOTAL(109,A1:A3)",
    );
    expect(buildAutoSumForCell(filtered, { row: 0, col: 5 })).toBe(
      "=SUBTOTAL(109,)",
    );
  });
});
