import { describe, expect, it } from "vitest";
import type { ReconciliationSheetSpec } from "../types/reconciliationFormula.types";
import type { SheetGridColumn } from "../types/sheetGrid.types";
import {
  sheetCellFormula,
  sheetTotalFormula,
  type SheetFormulaContext,
} from "./sheetCellFormula.rule";

const column = (key: string): SheetGridColumn => ({
  key,
  header: key,
  width: 100,
  format: "money",
});
const row = (id: string, left: number | null) => ({ id, cells: { left } });

const spec: ReconciliationSheetSpec = {
  helpers: [
    { key: "extra", header: "Điều chỉnh", format: "money", value: () => 0 },
  ],
  formulas: {
    left: (q) => `${q.sum("total", ["a"])}-${q.sum("amount", ["a", "b"])}`,
    used: (q) =>
      `SUMIFS(${q.range("amount", "other")},${q.range("code", "other")},${q.cell("code")})+${q.cell("extra")}`,
    broken: (q) => q.cell("khongCo"),
  },
};

const context = (
  ids: string[],
  over: Partial<SheetFormulaContext> = {},
): SheetFormulaContext => {
  const rows = ids.map((id) => ({
    ...row(id, id === "b" ? null : 5),
    cells: { left: id === "b" ? null : 5, used: 1, broken: 1 },
  }));
  return {
    label: "Theo sao kê",
    columns: ["code", "total", "amount", "left", "used", "broken"].map(column),
    spec,
    rows,
    rowAt: new Map(rows.map((r, i) => [r.id, i + 1])),
    sheetOf: (key) =>
      key === "other"
        ? { label: "Hóa đơn 'A'", columns: ["code", "amount"].map(column) }
        : undefined,
    flow: { header: "Thu / Chi", text: { in: "Thu", out: "Chi" } },
    ...over,
  };
};

describe("sheetCellFormula", () => {
  it("địa chỉ theo chữ cột và số hàng đang thấy", () => {
    expect(sheetCellFormula(context(["x", "a", "b"]), "a", "left")).toEqual({
      formula: "=B2-SUM(C2:C3)",
    });
    expect(sheetCellFormula(context(["b", "x", "a"]), "a", "left")).toEqual({
      formula: "=B3-SUM(C1,C3)",
    });
  });

  it("sheet khác ghi cả cột, cột phụ ghi tên trong ngoặc vuông", () => {
    expect(sheetCellFormula(context(["a"]), "a", "used")).toEqual({
      formula:
        "=SUMIFS('Hóa đơn ''A'''!B:B,'Hóa đơn ''A'''!A:A,A1)+[Điều chỉnh]",
    });
  });

  it("hàng liên quan đang bị lọc thì báo bỏ lọc; ô trống, ô không có công thức thì không có", () => {
    expect(sheetCellFormula(context(["a"]), "a", "left")).toEqual({
      filtered: true,
    });
    expect(sheetCellFormula(context(["a", "b"]), "b", "left")).toBeNull();
    expect(sheetCellFormula(context(["a"]), "a", "total")).toBeNull();
    expect(sheetCellFormula(context(["a"]), "a", "broken")).toBeNull();
  });

  it("hàng tổng: cộng cột, tách thu chi, hoặc có điều kiện", () => {
    const two = context(["a", "b"]);
    expect(sheetTotalFormula(two, "amount", false)).toBe("=SUM(C1:C2)");
    expect(sheetTotalFormula(two, "amount", true)).toBe(
      '=SUMIFS(C1:C2,[Thu / Chi],"Thu")\n=SUMIFS(C1:C2,[Thu / Chi],"Chi")',
    );
    const counted = context(["a", "b"], {
      spec: { formulas: {}, countWhen: { key: "code", criteria: "<>Hủy" } },
    });
    expect(sheetTotalFormula(counted, "amount", false)).toBe(
      '=SUMIFS(C1:C2,A1:A2,"<>Hủy")',
    );
  });
});
