import { describe, expect, it } from "vitest";
import { SpreadsheetStructureOp as Op } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  applyStructureChange,
  canApplyStructureChange,
} from "./structure-edit.helper";
import {
  remapIndex,
  rewriteFormulaForStructure,
} from "./structure-ref-rewrite";

const sheet = (
  id: string,
  name: string,
  cells: Record<string, string>,
  extra: Partial<SpreadsheetSheet> = {},
): SpreadsheetSheet => ({
  id,
  name,
  rowCount: 20,
  colCount: 10,
  cells: Object.fromEntries(
    Object.entries(cells).map(([a, raw]) => [a, { raw }]),
  ),
  ...extra,
});

describe("rewriteFormulaForStructure", () => {
  const ins = { op: Op.INSERT_ROWS, index: 2, count: 1 }; // chèn 1 dòng trước dòng 3
  const del = { op: Op.DELETE_ROWS, index: 2, count: 2 }; // xóa dòng 3–4

  it("dời tham chiếu sau chỗ chèn, giữ dấu $", () => {
    expect(rewriteFormulaForStructure("=A5+$B$1+B$7", ins, "S1", "S1")).toBe(
      "=A6+$B$1+B$8",
    );
  });

  it("nở vùng SUM khi chèn bên trong, co lại khi xóa", () => {
    expect(rewriteFormulaForStructure("=SUM(A1:A5)", ins, "S1", "S1")).toBe(
      "=SUM(A1:A6)",
    );
    expect(rewriteFormulaForStructure("=SUM(A1:A5)", del, "S1", "S1")).toBe(
      "=SUM(A1:A3)",
    );
  });

  it("tham chiếu bị xóa thành #REF!", () => {
    expect(rewriteFormulaForStructure("=A3*2+A4", del, "S1", "S1")).toBe(
      "=#REF!*2+#REF!",
    );
    expect(rewriteFormulaForStructure("=SUM(A3:A4)", del, "S1", "S1")).toBe(
      "=SUM(#REF!)",
    );
  });

  it("chỉ đổi tham chiếu tới đúng sheet, không đụng chuỗi trong ngoặc kép", () => {
    expect(
      rewriteFormulaForStructure('=Sheet2!B3+B3&"A5"', ins, "Sheet1", "Sheet2"),
    ).toBe('=Sheet2!B4+B3&"A5"');
    expect(
      rewriteFormulaForStructure("='Chi phí'!A5", ins, "X", "Chi phí"),
    ).toBe("='Chi phí'!A6");
  });

  it("chèn/xóa cột dời chữ cột", () => {
    const insCol = { op: Op.INSERT_COLS, index: 1, count: 1 };
    expect(
      rewriteFormulaForStructure("=A1+B1+SUM(A2:C2)", insCol, "S", "S"),
    ).toBe("=A1+C1+SUM(A2:D2)");
    const delCol = { op: Op.DELETE_COLS, index: 1, count: 1 };
    expect(rewriteFormulaForStructure("=B1+C1", delCol, "S", "S")).toBe(
      "=#REF!+B1",
    );
  });
});

describe("applyStructureChange", () => {
  it("dời ô, freeze, filter và công thức ở sheet khác", () => {
    const s1 = sheet(
      "s1",
      "Sheet1",
      { A1: "Tên", A3: "10", A5: "=SUM(A1:A4)" },
      { freezeRow: 2, filterRow: 3, rowHeights: { "4": 30 } },
    );
    const s2 = sheet("s2", "Sheet2", { B1: "=Sheet1!A5" });
    const [n1, n2] = applyStructureChange([s1, s2], "s1", {
      op: Op.INSERT_ROWS,
      index: 1,
      count: 2,
    });
    expect(n1.cells.A1.raw).toBe("Tên");
    expect(n1.cells.A5.raw).toBe("10");
    expect(n1.cells.A7.raw).toBe("=SUM(A1:A6)");
    expect(n1.rowCount).toBe(22);
    expect(n1.freezeRow).toBe(4);
    expect(n1.filterRow).toBe(5);
    expect(n1.rowHeights).toEqual({ "6": 30 });
    expect(n2.cells.B1.raw).toBe("=Sheet1!A7");
  });

  it("xóa dòng chứa hàng lọc thì bỏ lọc; xóa cột co colWidths và freezeCol", () => {
    const s = sheet(
      "s",
      "S",
      { A1: "x", C1: "=A1" },
      { filterRow: 0, freezeCol: 2, colWidths: { "0": 80, "2": 120 } },
    );
    const [rowDel] = applyStructureChange([s], "s", {
      op: Op.DELETE_ROWS,
      index: 0,
      count: 1,
    });
    expect(rowDel.filterRow).toBeNull();
    const [colDel] = applyStructureChange([s], "s", {
      op: Op.DELETE_COLS,
      index: 0,
      count: 1,
    });
    expect(colDel.cells.B1.raw).toBe("=#REF!");
    expect(colDel.colWidths).toEqual({ "1": 120 });
    expect(colDel.freezeCol).toBe(1);
    expect(colDel.colCount).toBe(9);
  });

  it("không vượt giới hạn 10.000 dòng và không xóa hết dòng", () => {
    const s = sheet("s", "S", {}, { rowCount: 10_000 });
    const ins = { op: Op.INSERT_ROWS, index: 0, count: 1 };
    expect(canApplyStructureChange(s, ins)).toBe(false);
    expect(applyStructureChange([s], "s", ins)[0]).toBe(s);
    expect(
      canApplyStructureChange(s, {
        op: Op.DELETE_ROWS,
        index: 0,
        count: 10_000,
      }),
    ).toBe(false);
  });
});

describe("di chuyển dòng/cột (kéo thả)", () => {
  const moveDown = { op: Op.MOVE_ROWS, index: 1, count: 1, to: 5 }; // dòng 2 xuống dưới dòng 5
  const moveUp = { op: Op.MOVE_ROWS, index: 4, count: 2, to: 0 }; // dòng 5–6 lên đầu

  it("hoán vị chỉ số khi dời xuống và dời lên", () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => remapIndex(i, moveDown))).toEqual([
      0, 4, 1, 2, 3, 5,
    ]);
    expect([0, 3, 4, 5, 6].map((i) => remapIndex(i, moveUp))).toEqual([
      2, 5, 0, 1, 6,
    ]);
  });

  it("công thức đi theo ô bị dời, đầu mút vùng đi theo ô của nó", () => {
    expect(rewriteFormulaForStructure("=A2*2", moveDown, "S1", "S1")).toBe(
      "=A5*2",
    );
    expect(
      rewriteFormulaForStructure("=SUM(A1:A3)", moveDown, "S1", "S1"),
    ).toBe("=SUM(A1:A2)");
    expect(rewriteFormulaForStructure("=$A$4", moveDown, "S1", "S1")).toBe(
      "=$A$3",
    );
  });

  it("dời dữ liệu, style, độ cao, dòng ẩn và công thức ở sheet khác", () => {
    const s1 = sheet(
      "s1",
      "Data",
      { A1: "1", A2: "2", A3: "3", B3: "=A2" },
      { rowHeights: { "1": 40 }, hiddenRows: [2] },
    );
    s1.cells.A2.style = { bold: true };
    const s2 = sheet("s2", "Report", { A1: "=Data!A2+Data!A3" });
    const [n1, n2] = applyStructureChange([s1, s2], "s1", {
      op: Op.MOVE_ROWS,
      index: 1,
      count: 1,
      to: 3,
    });
    expect(n1.cells.A3).toEqual({ raw: "2", style: { bold: true } });
    expect(n1.cells.A2.raw).toBe("3");
    expect(n1.cells.B2.raw).toBe("=A3");
    expect(n1.rowHeights).toEqual({ "2": 40 });
    expect(n1.hiddenRows).toEqual([1]);
    expect(n1.rowCount).toBe(20);
    expect(n2.cells.A1.raw).toBe("=Data!A3+Data!A2");
  });

  it("dời cột và chặn chỗ thả nằm trong khối", () => {
    const s1 = sheet(
      "s1",
      "S",
      { A1: "a", C1: "=A1" },
      { colWidths: { "0": 90 } },
    );
    const move = { op: Op.MOVE_COLS, index: 0, count: 1, to: 2 };
    const [n1] = applyStructureChange([s1], "s1", move);
    expect(n1.cells.B1.raw).toBe("a");
    expect(n1.cells.C1.raw).toBe("=B1");
    expect(n1.colWidths).toEqual({ "1": 90 });
    expect(
      canApplyStructureChange(s1, {
        op: Op.MOVE_COLS,
        index: 2,
        count: 2,
        to: 3,
      }),
    ).toBe(false);
    expect(
      canApplyStructureChange(s1, {
        op: Op.MOVE_COLS,
        index: 2,
        count: 2,
        to: 4,
      }),
    ).toBe(false);
  });
});
