import { FormulaErrorCode, SpreadsheetCellFormat } from "../model";
import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "./workbook-evaluator";

describe("workbook-evaluator", () => {
  it("evaluates cross-sheet formulas, formatting and IFERROR", () => {
    const sheets: SpreadsheetSheet[] = [
      {
        id: "s1",
        name: "TongHop",
        rowCount: 10,
        colCount: 5,
        cells: {
          A1: {
            raw: "1000000",
            style: { format: SpreadsheetCellFormat.CURRENCY_VND },
          },
          A2: { raw: "500000" },
          A3: {
            raw: "=SUM(A1:A2)+ChiTiet!B1",
            style: { format: SpreadsheetCellFormat.CURRENCY_VND },
          },
          A4: { raw: "=A1/0" },
          A5: { raw: '=IFERROR(A1/0, "Khong hop le")' },
        },
      },
      {
        id: "s2",
        name: "ChiTiet",
        rowCount: 10,
        colCount: 5,
        cells: {
          B1: { raw: "250000" },
        },
      },
    ];

    const res = evaluateWorkbook(sheets);
    expect(res.s1.A3.value).toBe(1750000);
    expect(res.s1.A3.display).toBe("1.750.000 ₫");
    expect(res.s1.A4.error).toBe(FormulaErrorCode.DIV0);
    expect(res.s1.A5.value).toBe("Khong hop le");
  });

  it("detects circular references with #CYCLE!", () => {
    const sheets: SpreadsheetSheet[] = [
      {
        id: "s1",
        name: "Sheet1",
        rowCount: 5,
        colCount: 5,
        cells: {
          A1: { raw: "=B1+1" },
          B1: { raw: "=A1+1" },
        },
      },
    ];
    const res = evaluateWorkbook(sheets);
    expect(res.s1.A1.error).toBe(FormulaErrorCode.CYCLE);
  });
});
