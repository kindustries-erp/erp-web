import { describe, expect, it } from "vitest";
import { SpreadsheetFindScope as Scope } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  findSpreadsheetMatches,
  replaceInSpreadsheet,
} from "./spreadsheet-find.helper";
import { evaluateWorkbook } from "./workbook-evaluator";

const sheet: SpreadsheetSheet = {
  id: "s",
  name: "S",
  rowCount: 10,
  colCount: 5,
  cells: {
    B2: { raw: "Hà Nội" },
    A1: { raw: "hà nội - chi nhánh" },
    A3: { raw: '=CONCAT("Hà ","Nội")' },
    C1: { raw: "Đà Nẵng" },
  },
};
const evalMap = evaluateWorkbook([sheet]).s;
const values = { matchCase: false, scope: Scope.VALUES };

describe("findSpreadsheetMatches", () => {
  it("tìm không phân biệt hoa thường, theo thứ tự dòng rồi cột, xét kết quả công thức", () => {
    expect(findSpreadsheetMatches(sheet, evalMap, "hà nội", values)).toEqual([
      "A1",
      "B2",
      "A3",
    ]);
  });

  it("khớp hoa thường và phạm vi công thức", () => {
    expect(
      findSpreadsheetMatches(sheet, evalMap, "Hà Nội", {
        ...values,
        matchCase: true,
      }),
    ).toEqual(["B2", "A3"]);
    expect(
      findSpreadsheetMatches(sheet, evalMap, "CONCAT", {
        matchCase: false,
        scope: Scope.FORMULAS,
      }),
    ).toEqual(["A3"]);
  });
});

describe("replaceInSpreadsheet", () => {
  it("thay tất cả ở ô giá trị, bỏ qua ô công thức khi phạm vi là giá trị", () => {
    const addrs = findSpreadsheetMatches(sheet, evalMap, "hà nội", values);
    const out = replaceInSpreadsheet(sheet, addrs, "hà nội", "HN", values);
    expect(out.count).toBe(2);
    expect(out.sheet.cells.A1.raw).toBe("HN - chi nhánh");
    expect(out.sheet.cells.B2.raw).toBe("HN");
    expect(out.sheet.cells.A3.raw).toBe('=CONCAT("Hà ","Nội")');
  });

  it("chuỗi thay thế chứa $ không bị hiểu là nhóm regex", () => {
    const out = replaceInSpreadsheet(sheet, ["C1"], "Đà", "$1", values);
    expect(out.sheet.cells.C1.raw).toBe("$1 Nẵng");
  });
});
