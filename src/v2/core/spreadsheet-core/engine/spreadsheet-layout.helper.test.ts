import { describe, expect, it } from "vitest";
import { SpreadsheetFreezeMode } from "../domain/enums/spreadsheet.enum";
import {
  SPREADSHEET_MAX_FREEZE_COLS,
  SPREADSHEET_MAX_FREEZE_ROWS,
} from "../domain/spreadsheet.constants";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  applyFreezeMode,
  computeAutofitWidth,
  frozenColOffsets,
} from "./spreadsheet-layout.helper";

const sheet = (extra: Partial<SpreadsheetSheet> = {}): SpreadsheetSheet => ({
  id: "s",
  name: "S",
  rowCount: 100,
  colCount: 30,
  cells: {},
  ...extra,
});

describe("applyFreezeMode", () => {
  const at = { row: 3, col: 2 };
  it.each([
    [SpreadsheetFreezeMode.FIRST_ROW, 1, 0],
    [SpreadsheetFreezeMode.FIRST_COL, 0, 1],
    [SpreadsheetFreezeMode.AT_SELECTION, 3, 2],
    [SpreadsheetFreezeMode.NONE, 0, 0],
  ])("%s → freezeRow %i, freezeCol %i", (mode, rows, cols) => {
    const out = applyFreezeMode(sheet({ freezeRow: 5 }), mode, at);
    expect([out.freezeRow, out.freezeCol]).toEqual([rows, cols]);
  });

  it("giới hạn theo MAX_FREEZE_ROWS / MAX_FREEZE_COLS", () => {
    const out = applyFreezeMode(sheet(), SpreadsheetFreezeMode.AT_SELECTION, {
      row: 90,
      col: 25,
    });
    expect(out.freezeRow).toBe(SPREADSHEET_MAX_FREEZE_ROWS);
    expect(out.freezeCol).toBe(SPREADSHEET_MAX_FREEZE_COLS);
  });
});

describe("frozenColOffsets", () => {
  it("cộng dồn độ rộng cột (mặc định hoặc đã đổi) sau cột số dòng", () => {
    const s = sheet({ freezeCol: 3, colWidths: { "1": 200 } });
    expect(frozenColOffsets(s, 112, 44)).toEqual([44, 156, 356]);
  });

  it("không cố định cột thì rỗng", () => {
    expect(frozenColOffsets(sheet(), 112, 44)).toEqual([]);
  });
});

describe("computeAutofitWidth", () => {
  const measure = (e: { text: string }) => e.text.length * 7;
  const opts = { min: 56, max: 400, padding: 16 };

  it("lấy chữ dài nhất + đệm", () => {
    expect(
      computeAutofitWidth(
        [{ text: "abc" }, { text: "Hà Nội 2026" }, { text: "" }],
        measure,
        opts,
      ),
    ).toBe(11 * 7 + 16);
  });

  it("kẹp trong [min, max]", () => {
    expect(computeAutofitWidth([{ text: "" }], measure, opts)).toBe(56);
    expect(
      computeAutofitWidth([{ text: "x".repeat(200) }], measure, opts),
    ).toBe(400);
  });
});
