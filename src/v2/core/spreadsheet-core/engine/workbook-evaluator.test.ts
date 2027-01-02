import { FormulaErrorCode, SpreadsheetCellFormat } from "../model";
import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "./workbook-evaluator";

describe("kết quả tính khi cần", () => {
  it("duyệt như object thường, ô không có thì undefined", () => {
    const { s } = evaluateWorkbook([
      {
        id: "s",
        name: "S",
        rowCount: 2,
        colCount: 2,
        cells: { A1: { raw: "2" }, B1: { raw: "=A1*3" } },
      },
    ]);
    expect(Object.keys(s)).toEqual(["A1", "B1"]);
    expect(Object.values(s).map((c) => c.value)).toEqual([2, 6]);
    expect("B1" in s).toBe(true);
    expect("C1" in s).toBe(false);
    expect(s.C1).toBeUndefined();
    expect(s.B1).toBe(s.B1);
    expect({ ...s }).toEqual({ A1: s.A1, B1: s.B1 });
  });
});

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

  it("so sánh như Excel: ô trống bằng chuỗi rỗng và bằng 0, chữ không phân biệt hoa thường", () => {
    const formulas: Record<string, unknown> = {
      '=A1=""': true,
      "=A1=0": true,
      '=A1<>""': false,
      '=B1="ĐÃ HỦY"': true,
      '=B1<>"Đã hủy"': false,
      '=""=0': false,
      '="5"=5': false,
      "=ROUND(-2.5,0)": -3,
      "=ROUND(2.5,0)": 3,
    };
    const cells: SpreadsheetSheet["cells"] = { B1: { raw: "đã hủy" } };
    Object.keys(formulas).forEach((raw, i) => {
      cells[`C${i + 1}`] = { raw };
    });
    const result = evaluateWorkbook([
      { id: "s", name: "S", rowCount: 20, colCount: 5, cells },
    ]).s;
    Object.entries(formulas).forEach(([raw, value], i) =>
      expect([raw, result[`C${i + 1}`].value]).toEqual([raw, value]),
    );
  });
});
