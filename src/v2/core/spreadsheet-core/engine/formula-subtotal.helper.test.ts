import { describe, expect, it } from "vitest";
import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type {
  CellRawData,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "./workbook-evaluator";

/** B2:B5 = 10, 20, 30, 40; A2:A5 nhãn lọc; dòng 1 là tiêu đề lọc. */
function sheetWith(
  cells: Record<string, CellRawData>,
  extra: Partial<SpreadsheetSheet> = {},
): SpreadsheetSheet {
  return {
    id: "s1",
    name: "Sheet1",
    rowCount: 20,
    colCount: 5,
    cells: {
      A1: { raw: "Nhóm" },
      B1: { raw: "Tiền" },
      A2: { raw: "x" },
      A3: { raw: "y" },
      A4: { raw: "x" },
      A5: { raw: "y" },
      B2: { raw: "10" },
      B3: { raw: "20" },
      B4: { raw: "30" },
      B5: { raw: "40" },
      ...cells,
    },
    ...extra,
  };
}

const valueOf = (sheet: SpreadsheetSheet, addr: string) =>
  evaluateWorkbook([sheet])[sheet.id][addr]?.value;

describe("SUBTOTAL", () => {
  it.each([
    [1, 25],
    [2, 4],
    [3, 4],
    [4, 40],
    [5, 10],
    [6, 240000],
    [9, 100],
    [109, 100],
    [11, 125],
    [10, 500 / 3],
  ])("mã %i trên B2:B5", (code, expected) => {
    const sheet = sheetWith({ C1: { raw: `=SUBTOTAL(${code}, B2:B5)` } });
    expect(valueOf(sheet, "C1")).toBeCloseTo(expected as number, 6);
  });

  it("mã 7 và 8 là độ lệch chuẩn mẫu và tổng thể", () => {
    const s7 = sheetWith({ C1: { raw: "=SUBTOTAL(7, B2:B5)" } });
    const s8 = sheetWith({ C1: { raw: "=SUBTOTAL(8, B2:B5)" } });
    expect(valueOf(s7, "C1")).toBeCloseTo(Math.sqrt(500 / 3), 6);
    expect(valueOf(s8, "C1")).toBeCloseTo(Math.sqrt(125), 6);
  });

  it("bỏ dòng đang bị lọc ẩn", () => {
    const sheet = sheetWith(
      { C1: { raw: "=SUBTOTAL(9, B2:B5)" }, D1: { raw: "=SUM(B2:B5)" } },
      { filterRow: 0, columnFilters: { "0": ["x"] } },
    );
    expect(valueOf(sheet, "C1")).toBe(40);
    expect(valueOf(sheet, "D1")).toBe(100);
  });

  it("mã 101–111 bỏ dòng ẩn tay, mã 1–11 vẫn tính", () => {
    const sheet = sheetWith(
      {
        C1: { raw: "=SUBTOTAL(9, B2:B5)" },
        D1: { raw: "=SUBTOTAL(109, B2:B5)" },
      },
      { hiddenRows: [2] },
    );
    expect(valueOf(sheet, "C1")).toBe(100);
    expect(valueOf(sheet, "D1")).toBe(80);
  });

  it("bỏ ô SUBTOTAL lồng trong vùng, kể cả chính ô tổng ở cuối vùng", () => {
    const sheet = sheetWith({
      B6: { raw: "=SUBTOTAL(9, B2:B5)" },
      B7: { raw: "=SUBTOTAL(9, B2:B7)" },
    });
    expect(valueOf(sheet, "B6")).toBe(100);
    expect(valueOf(sheet, "B7")).toBe(100);
  });

  it("mã không hợp lệ trả #VALUE!", () => {
    const sheet = sheetWith({
      C1: { raw: "=SUBTOTAL(12, B2:B5)" },
      C2: { raw: "=SUBTOTAL(9)" },
    });
    expect(valueOf(sheet, "C1")).toBe(FormulaErrorCode.VALUE);
    expect(valueOf(sheet, "C2")).toBe(FormulaErrorCode.VALUE);
  });
});
