import { describe, expect, it } from "vitest";
import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "./workbook-evaluator";

const DATA: Record<string, string> = {
  A1: "SP01",
  B1: "Xăng",
  C1: "100",
  A2: "SP02",
  B2: "Dầu",
  C2: "250",
  A3: "SP03",
  B3: "Xăng",
  C3: "300",
  E1: "10",
  E2: "20",
  E3: "30",
};

function evalCell(formula: string) {
  const sheet: SpreadsheetSheet = {
    id: "s",
    name: "Sheet1",
    rowCount: 20,
    colCount: 10,
    cells: Object.fromEntries(
      Object.entries({ ...DATA, H1: formula }).map(([a, raw]) => [a, { raw }]),
    ),
  };
  const cell = evaluateWorkbook([sheet]).s.H1;
  return cell.error ?? cell.value;
}

describe("hàm tra cứu", () => {
  it("VLOOKUP khớp chính xác và gần đúng", () => {
    expect(evalCell('=VLOOKUP("sp02", A1:C3, 3, FALSE)')).toBe(250);
    expect(evalCell('=VLOOKUP("SP09", A1:C3, 2, FALSE)')).toBe(
      FormulaErrorCode.NA,
    );
    expect(evalCell("=VLOOKUP(25, E1:E3, 1)")).toBe(20);
    expect(evalCell('=VLOOKUP("SP01", A1:C3, 4, FALSE)')).toBe(
      FormulaErrorCode.REF,
    );
  });

  it("XLOOKUP: giá trị mặc định khi không thấy, kiểu khớp, tìm từ cuối", () => {
    expect(evalCell('=XLOOKUP("SP03", A1:A3, C1:C3)')).toBe(300);
    expect(evalCell('=XLOOKUP("SP09", A1:A3, C1:C3, "Không có")')).toBe(
      "Không có",
    );
    expect(evalCell('=XLOOKUP(25, E1:E3, A1:A3, "", 1)')).toBe("SP03");
    expect(evalCell('=XLOOKUP("Xăng", B1:B3, C1:C3, "", 0, -1)')).toBe(300);
  });

  it("INDEX và MATCH", () => {
    expect(evalCell("=INDEX(A1:C3, 2, 3)")).toBe(250);
    expect(evalCell('=INDEX(A1:C3, MATCH("SP03", A1:A3, 0), 2)')).toBe("Xăng");
    expect(evalCell("=MATCH(25, E1:E3)")).toBe(2);
    expect(evalCell("=INDEX(A1:C3, 5, 1)")).toBe(FormulaErrorCode.REF);
  });

  it("COUNTIFS, AVERAGEIFS, MAXIFS, MINIFS", () => {
    expect(evalCell('=COUNTIFS(B1:B3, "Xăng", C1:C3, ">150")')).toBe(1);
    expect(evalCell('=AVERAGEIFS(C1:C3, B1:B3, "Xăng")')).toBe(200);
    expect(evalCell('=MAXIFS(C1:C3, B1:B3, "Xăng")')).toBe(300);
    expect(evalCell('=MINIFS(C1:C3, B1:B3, "Dầu")')).toBe(250);
    expect(evalCell('=AVERAGEIFS(C1:C3, B1:B3, "Gas")')).toBe(
      FormulaErrorCode.DIV0,
    );
    expect(evalCell('=COUNTIFS(B1:B3, "Xăng", C1:C2, ">0")')).toBe(
      FormulaErrorCode.VALUE,
    );
  });

  it("SUMPRODUCT nhân từng cặp rồi cộng", () => {
    expect(evalCell("=SUMPRODUCT(C1:C3, E1:E3)")).toBe(
      100 * 10 + 250 * 20 + 300 * 30,
    );
    expect(evalCell("=SUMPRODUCT(C1:C3, E1:E2)")).toBe(FormulaErrorCode.VALUE);
  });
});

describe("hàm văn bản", () => {
  it("TEXT định dạng số, phần trăm và ngày", () => {
    expect(evalCell('=TEXT(1234567.891, "#,##0.00")')).toBe("1.234.567,89");
    expect(evalCell('=TEXT(0.125, "0.0%")')).toBe("12,5%");
    expect(evalCell('=TEXT("05/03/2026", "yyyy-mm-dd")')).toBe("2026-03-05");
    expect(evalCell('=TEXT(46000, "dd/mm/yyyy")')).toBe("09/12/2025");
  });

  it("SUBSTITUTE thay tất cả hoặc đúng lần thứ n", () => {
    expect(evalCell('=SUBSTITUTE("a-b-c", "-", "/")')).toBe("a/b/c");
    expect(evalCell('=SUBSTITUTE("a-b-c", "-", "/", 2)')).toBe("a-b/c");
  });

  it("FIND phân biệt hoa thường, không thấy báo #VALUE!", () => {
    expect(evalCell('=FIND("b", "abcb", 3)')).toBe(4);
    expect(evalCell('=FIND("B", "abc")')).toBe(FormulaErrorCode.VALUE);
  });
});
