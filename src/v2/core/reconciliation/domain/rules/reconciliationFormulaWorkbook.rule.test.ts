import { describe, expect, it } from "vitest";
import {
  detectPivotRange,
  evaluateWorkbook,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import type {
  ReconciliationFormulaSource,
  ReconciliationSheetSpec,
} from "../types/reconciliationFormula.types";
import type { SheetGridColumn, SheetGridRow } from "../types/sheetGrid.types";
import { buildFormulaWorkbook } from "./reconciliationFormulaWorkbook.rule";

const labels = {
  total: "Tổng",
  totalIn: "Tổng thu",
  totalOut: "Tổng chi",
  flow: "Thu / Chi",
  shown: "Đang hiện",
  mismatch: "Khác trang",
};
const column = (
  key: string,
  over: Partial<SheetGridColumn> = {},
): SheetGridColumn => ({
  key,
  header: key,
  width: 100,
  format: "text",
  ...over,
});
const money = (key: string, over: Partial<SheetGridColumn> = {}) =>
  column(key, { format: "money", sum: true, ...over });
const row = (id: string, cells: SheetGridRow["cells"]): SheetGridRow => ({
  id,
  cells,
});

const spec: ReconciliationSheetSpec = {
  helpers: [
    {
      key: "extra",
      header: "Nơi khác",
      format: "money",
      value: (r) => (r.id === "a" ? 5 : null),
    },
  ],
  formulas: {
    left: (q) => `${q.cell("amount")}-${q.cell("extra")}`,
  },
};
const base = (
  over: Partial<ReconciliationFormulaSource> = {},
): ReconciliationFormulaSource => ({
  key: "doc",
  label: "Chứng từ",
  columns: [
    column("code", { pinned: true }),
    money("amount"),
    money("left"),
    column("note"),
  ],
  rows: [
    row("a", { code: "A", amount: 100, left: 95 }),
    row("b", { code: "B", amount: 200, left: 200 }),
    row("c", { code: "C", amount: 40, left: 40 }),
  ],
  hiddenKeys: ["note"],
  hiddenRowIds: new Set(["b"]),
  totals: [{ label: "Tổng", cells: { amount: 140, left: 135 } }],
  spec,
  ...over,
});
const build = (...sources: ReconciliationFormulaSource[]) =>
  buildFormulaWorkbook(sources, labels);
const edit = (sheet: SpreadsheetSheet, addr: string, raw: string) => ({
  ...sheet,
  cells: { ...sheet.cells, [addr]: { raw } },
});

describe("buildFormulaWorkbook", () => {
  it("hàng tổng ở trên, tên cột bật bộ lọc, đủ hàng; phần không hiện thì ẩn", () => {
    const { sheets, mismatches } = build(base());
    const [sheet] = sheets;
    expect(mismatches).toBe(0);
    expect(sheet.cells.A1.raw).toBe("Tổng");
    expect(sheet.cells.B1.raw).toBe("=SUBTOTAL(109,$B$3:$B$5)");
    expect(sheet.cells.B1.style).not.toHaveProperty("bg");
    expect(sheet.cells.A2.raw).toBe("code");
    expect(sheet.cells.C3.raw).toBe("=B3-E3");
    expect(sheet.cells.A4.raw).toBe("B");
    expect(sheet).toMatchObject({
      freezeRow: 2,
      freezeCol: 1,
      filterRow: 1,
      filterRowEnd: 4,
      filterColRange: [0, 3],
      hiddenRows: [3],
      hiddenCols: [3, 4],
    });
    expect(evaluateWorkbook(sheets)[sheet.id].B1.value).toBe(140);
  });

  it("sửa số thì ô tính và tổng đổi theo; bỏ ẩn hàng thì tổng cộng thêm", () => {
    const [sheet] = build(base()).sheets;
    const edited = { ...edit(sheet, "B3", "500"), hiddenRows: [] };
    const values = evaluateWorkbook([edited])[sheet.id];
    expect(values.C3.value).toBe(495);
    expect(values.C1.value).toBe(495 + 200 + 40);
  });

  it("sheet có thu lẫn chi: hai hàng tổng, không cộng lẫn, bỏ hàng ẩn", () => {
    const { sheets, mismatches } = build(
      base({
        columns: [
          column("type"),
          money("in", { flow: "in" }),
          money("out", { flow: "out" }),
          money("used"),
        ],
        rows: [
          row("a", { type: "Thu tiền", in: 10, used: 1 }),
          row("b", { type: "Chi tiền", out: 20, used: 2 }),
          row("c", { type: "Thu tiền", in: 30, used: 4 }),
        ],
        hiddenKeys: [],
        hiddenRowIds: new Set(["c"]),
        totals: [
          { label: "", cells: { in: 10, out: 20, used: { in: 1, out: 2 } } },
        ],
        spec: {
          formulas: {},
          flow: {
            of: (r) => (String(r.cells.type).startsWith("Thu") ? "in" : "out"),
            formula: (q) => `LEFT(${q.cell("type")},3)`,
          },
        },
      }),
    );
    const values = evaluateWorkbook(sheets)[sheets[0].id];
    expect(mismatches).toBe(0);
    expect([values.A1.value, values.B1.value, values.D1.value]).toEqual([
      "Tổng thu",
      10,
      1,
    ]);
    expect([values.A2.value, values.C2.value, values.D2.value]).toEqual([
      "Tổng chi",
      20,
      2,
    ]);
    expect(sheets[0].cells.C1.raw).toBe("");
  });

  it("có điều kiện cộng: bỏ hàng không thỏa", () => {
    const { sheets, mismatches } = build(
      base({
        totals: [{ label: "", cells: { amount: 40, left: 40 } }],
        spec: { ...spec, countWhen: { key: "code", criteria: "<>A" } },
      }),
    );
    expect(mismatches).toBe(0);
    expect(evaluateWorkbook(sheets)[sheets[0].id].B1.value).toBe(40);
  });

  it("công thức ra số khác trang: giữ số của trang, ghi chú ở ô và đếm", () => {
    const source = base();
    source.rows[2] = row("c", { code: "C", amount: 40, left: 39 });
    source.totals = [{ label: "", cells: { amount: 140, left: 134 } }];
    const { sheets, mismatches } = build(source);
    expect(mismatches).toBe(1);
    expect(sheets[0].cells.C5).toMatchObject({ raw: "39", note: "Khác trang" });
    // Hàng tổng chỉ lệch theo ô đó nên vẫn là công thức.
    expect(sheets[0].cells.C1.raw).toBe("=SUBTOTAL(109,$C$3:$C$5)");
    expect(evaluateWorkbook(sheets)[sheets[0].id].C1.value).toBe(134);
  });

  it("trỏ tới sheet hoặc cột không có: ô giữ số, không báo lệch", () => {
    const { sheets, mismatches } = build(
      base({
        spec: {
          formulas: { left: (q) => `SUM(${q.range("amount", "bank")})` },
        },
      }),
    );
    expect(mismatches).toBe(0);
    expect(sheets[0].cells.C3).toMatchObject({ raw: "95" });
  });

  it("tham chiếu sheet khác và cộng theo nhóm hàng", () => {
    const { sheets, mismatches } = build(
      base(),
      base({
        key: "sum",
        label: "Tổng hợp",
        rows: [
          row("x", { code: "A", amount: 100, left: 100 }),
          row("y", { code: "Z", amount: 1, left: 341 }),
        ],
        hiddenRowIds: new Set(),
        totals: undefined,
        spec: {
          formulas: {
            amount: (q, r) =>
              r.id === "x"
                ? `SUMIFS(${q.range("amount", "doc")},${q.range("code", "doc")},${q.cell("code")})`
                : null,
            left: (q, r) =>
              r.id === "x"
                ? q.sum("amount", ["x"])
                : `SUM(${q.range("amount", "doc")})+${q.sum("amount", ["y"])}`,
          },
        },
      }),
    );
    expect(mismatches).toBe(0);
    expect(sheets[1].cells.B3.raw).toBe(
      "=SUMIFS('Chứng từ'!$B$3:$B$5,'Chứng từ'!$A$3:$A$5,A3)",
    );
    expect(sheets[1].cells.C3.raw).toBe("=B3");
  });

  it("ô trang để trống thì không đặt công thức; sheet không có hàng vẫn dựng được", () => {
    const source = base();
    source.rows[1] = row("b", { code: "B", amount: 200 });
    expect(build(source).sheets[0].cells.C4).toBeUndefined();
    const empty = build(base({ rows: [], hiddenRowIds: new Set() }));
    expect(empty.mismatches).toBe(0);
    expect(empty.sheets[0].filterRow).toBeUndefined();
  });

  it("điều kiện lọc thành bộ lọc thật: bỏ lọc thì hàng hiện lại", () => {
    const { sheets, mismatches } = build(
      base({
        hiddenRowIds: new Set(),
        filters: [{ key: "code", rowIds: new Set(["a", "c"]) }],
      }),
    );
    expect(mismatches).toBe(0);
    expect(sheets[0].columnFilters).toEqual({ 0: ["A", "C"] });
    expect(sheets[0].hiddenRows).toBeUndefined();
    expect(evaluateWorkbook(sheets)[sheets[0].id].B1.value).toBe(140);
    const open = [{ ...sheets[0], columnFilters: {} }];
    expect(evaluateWorkbook(open)[sheets[0].id].B1.value).toBe(340);
  });

  it("lọc theo chữ của ô ra khác trang thì giữ cách ẩn hàng", () => {
    const source = base({
      hiddenRowIds: new Set(),
      filters: [{ key: "code", rowIds: new Set(["a", "c"]) }],
    });
    source.rows[1] = row("b", { code: "A", amount: 200, left: 200 });
    const [sheet] = build(source).sheets;
    expect(sheet.columnFilters).toBeUndefined();
    expect(sheet.hiddenRows).toEqual([3]);
  });

  it("tên cột: nền vàng ở cột điền, xám ở cột chỉ xem, hướng dẫn thành ghi chú", () => {
    const [sheet] = build(
      base({
        columns: [
          column("code", { zone: "info" }),
          money("amount", { zone: "fill", hint: "Điền số tiền" }),
          money("left", { zone: "calc" }),
          column("note"),
        ],
      }),
    ).sheets;
    expect(sheet.cells.B2).toMatchObject({
      note: "Điền số tiền",
      style: { bg: "#fef3c7", color: "#1f2937" },
    });
    expect(sheet.cells.A2.style?.bg).toBe("#e5e7eb");
    expect(sheet.cells.A2.note).toBeUndefined();
  });

  it("lập pivot từ ô bất kỳ: lấy đúng hàng tên cột, không lấy hàng tổng", () => {
    const { sheets } = build(base());
    const range = detectPivotRange(
      sheets[0],
      evaluateWorkbook(sheets)[sheets[0].id],
      { start: { row: 3, col: 1 }, end: { row: 3, col: 1 } },
    );
    expect(range).toMatchObject({ minRow: 1, maxRow: 4, maxCol: 3 });
  });
});
