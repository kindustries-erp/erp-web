import { describe, expect, it } from "vitest";
import {
  SpreadsheetPivotGrandTotalScope as Scope,
  SpreadsheetPivotLayout as Layout,
  SpreadsheetPivotSubtotalPosition as Position,
} from "../../domain/enums/pivot.enum";
import type { SpreadsheetPivotOptions } from "../../domain/types/pivot.types";
import { evaluateWorkbook } from "../workbook-evaluator";
import { buildPivot } from "./pivot-build";
import { pivotPathKey } from "./pivot-key.helper";
import { pivotDrillRecords } from "./pivot-sheet-ops";
import { lastOf, LABELS, pivotOf, ROWS, sheetOf } from "./pivot.fixtures";

const sheet = sheetOf("Data", ROWS);
const evalMap = evaluateWorkbook([sheet]).Data;
const base = pivotOf().options;
const rows = [
  { col: 2, title: "Loại" },
  { col: 1, title: "Đối tượng" },
];
const build = (patch: Partial<SpreadsheetPivotOptions>, extra = {}) =>
  buildPivot(
    pivotOf({ rows, cols: [], options: { ...base, ...patch }, ...extra }),
    sheet,
    evalMap,
    LABELS,
  );
const table = (patch: Partial<SpreadsheetPivotOptions>, extra = {}) =>
  build(patch, extra).layout?.cells.map((line) => line.map((c) => c.raw));

describe("trình bày pivot", () => {
  it("Phân cấp: tên nhóm một dòng riêng, tổng ở cuối hoặc đầu nhóm", () => {
    expect(table({ layout: Layout.OUTLINE })?.slice(0, 7)).toEqual([
      ["Loại", "Đối tượng", "Tổng Số tiền"],
      ["Chi", ""],
      ["", "Phụ tùng B", "850000"],
      ["", "Thợ sơn A", "2000000"],
      ["", "(trống)", "70000"],
      ["Tổng Chi", "", "2920000"],
      ["Thu", ""],
    ]);
    const top = table({
      layout: Layout.OUTLINE,
      subtotalPosition: Position.TOP,
      repeatLabels: true,
    });
    expect(top?.slice(1, 3)).toEqual([
      ["Chi", "", "2920000"],
      ["Chi", "Phụ tùng B", "850000"],
    ]);
    expect(top?.flat()).not.toContain("Tổng Chi");
  });

  it("Gọn: một cột nhãn, nhóm con thụt lề", () => {
    const { layout } = build({
      layout: Layout.COMPACT,
      subtotalPosition: Position.TOP,
      blankRows: true,
      repeatLabels: true,
    });
    expect(layout?.labelCols).toBe(1);
    expect(layout?.cells.map((l) => l.map((c) => c.raw))).toEqual([
      ["Nhãn hàng", "Tổng Số tiền"],
      ["Chi", "2920000"],
      ["Phụ tùng B", "850000"],
      ["Thợ sơn A", "2000000"],
      ["(trống)", "70000"],
      [],
      ["Thu", "2100000"],
      ["Khách C", "2100000"],
      [],
      ["Tổng cộng", "5020000"],
    ]);
    expect(layout?.cells[2][0].style?.indent).toBe(1);
    expect(layout?.cells[1][0].style?.indent).toBeUndefined();
  });

  it("Dạng bảng: lặp nhãn, dòng trống; tổng đầu nhóm không áp dụng", () => {
    expect(
      table({
        repeatLabels: true,
        blankRows: true,
        subtotalPosition: Position.TOP,
      })?.slice(1, 7),
    ).toEqual([
      ["Chi", "Phụ tùng B", "850000"],
      ["Chi", "Thợ sơn A", "2000000"],
      ["Chi", "(trống)", "70000"],
      ["Tổng Chi", "", "2920000"],
      [],
      ["Thu", "Khách C", "2100000"],
    ]);
  });

  it("tổng cộng chỉ bên phải, chỉ dưới cùng, hoặc không hiện", () => {
    const shape = (patch: Partial<SpreadsheetPivotOptions>) => {
      const cells = table(
        { blankRows: true, ...patch },
        { rows: pivotOf().rows, cols: pivotOf().cols },
      );
      return [lastOf(cells?.[0]) === "Tổng cộng", lastOf(cells)?.[0]];
    };
    expect(shape({})).toEqual([true, "Tổng cộng"]);
    expect(shape({ grandTotalScope: Scope.RIGHT_COLUMN })).toEqual([
      true,
      "(trống)",
    ]);
    expect(shape({ grandTotalScope: Scope.BOTTOM_ROW })).toEqual([
      false,
      "Tổng cộng",
    ]);
    expect(shape({ grandTotal: false })).toEqual([false, "(trống)"]);
  });

  it("nhóm đang thu gọn luôn hiện số, mở nút đúng cột", () => {
    for (const layout of Object.values(Layout)) {
      const result = build(
        { layout, subtotal: false },
        { collapsed: [pivotPathKey(["chi"])] },
      ).layout;
      expect(lastOf(result?.cells[1])?.raw).toBe("2920000");
      expect(result?.rows[1]?.toggles[0]).toMatchObject({
        col: 0,
        collapsed: true,
      });
    }
  });

  it("mọi kiểu: tổng không đổi, số nào bấm đúp cũng ra đúng dòng gốc", () => {
    let checked = 0;
    for (const layout of Object.values(Layout))
      for (const subtotalPosition of Object.values(Position))
        for (const blankRows of [true, false])
          for (const repeatLabels of [true, false]) {
            const result = build(
              { layout, subtotalPosition, blankRows, repeatLabels },
              {
                rows: [...rows, { col: 3, title: "Hạng mục" }],
                cols: pivotOf().cols,
              },
            );
            const cells = result.layout!.cells;
            expect(lastOf(lastOf(cells))?.raw).toBe("5020000");
            cells.forEach((line, row) => {
              if (row < result.layout!.headerRows) return;
              for (
                let col = result.layout!.labelCols;
                col < result.layout!.labelCols + result.layout!.columns.length;
                col += 1
              ) {
                const records = pivotDrillRecords(result, row, col);
                const sum = (records ?? []).reduce(
                  (s, r) => s + Number(r.cell(4)?.value),
                  0,
                );
                expect(sum).toBe(Number(line[col]?.raw || 0));
                checked += 1;
              }
            });
          }
    expect(checked).toBeGreaterThan(1000);
  });
});
