import { describe, expect, it } from "vitest";
import { SpreadsheetStructureOp as Op } from "../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  expandSelectionToMerges,
  findMergeAt,
  mergeRange,
  mergeWouldLoseData,
  remapMerges,
  unmergeRange,
} from "./spreadsheet-merge.helper";
import { remapSheetExtras } from "./structure-extras.helper";

const sheet = (extra: Partial<SpreadsheetSheet> = {}): SpreadsheetSheet => ({
  id: "s1",
  name: "S",
  rowCount: 10,
  colCount: 6,
  cells: {},
  ...extra,
});
const rng = (r1: number, c1: number, r2: number, c2: number) => ({
  start: { row: r1, col: c1 },
  end: { row: r2, col: c2 },
});
const A1B2 = { row: 0, col: 0, rowSpan: 2, colSpan: 2 };

describe("spreadsheet-merge.helper", () => {
  it("findMergeAt trả vùng gộp chứa ô", () => {
    expect(findMergeAt([A1B2], 1, 1)).toEqual(A1B2);
    expect(findMergeAt([A1B2], 2, 0)).toBeNull();
    expect(findMergeAt(undefined, 0, 0)).toBeNull();
  });

  it("gộp xóa ô ngoài trên-trái, báo mất dữ liệu", () => {
    const s = sheet({ cells: { A1: { raw: "x" }, B2: { raw: "y" } } });
    expect(mergeWouldLoseData(s, rng(0, 0, 1, 1))).toBe(true);
    expect(
      mergeWouldLoseData(
        sheet({ cells: { A1: { raw: "x" } } }),
        rng(0, 0, 1, 1),
      ),
    ).toBe(false);
    const merged = mergeRange(s, rng(1, 1, 0, 0));
    expect(merged.cells).toEqual({ A1: { raw: "x" } });
    expect(merged.merges).toEqual([A1B2]);
  });

  it("gộp đè vùng gộp giao nhau; gộp 1 ô không đổi gì", () => {
    const s = sheet({
      merges: [A1B2, { row: 5, col: 0, rowSpan: 2, colSpan: 1 }],
    });
    const merged = mergeRange(s, rng(1, 1, 2, 3));
    expect(merged.merges).toEqual([
      { row: 5, col: 0, rowSpan: 2, colSpan: 1 },
      { row: 1, col: 1, rowSpan: 2, colSpan: 3 },
    ]);
    expect(mergeRange(s, rng(3, 3, 3, 3))).toBe(s);
  });

  it("hủy gộp các vùng giao vùng chọn", () => {
    const s = sheet({ merges: [A1B2] });
    expect(unmergeRange(s, rng(1, 1, 1, 1)).merges).toBeUndefined();
    expect(unmergeRange(s, rng(4, 4, 4, 4))).toBe(s);
  });

  it("nới vùng chọn phủ trọn vùng gộp, kể cả gộp nối tiếp", () => {
    const merges = [A1B2, { row: 1, col: 2, rowSpan: 3, colSpan: 1 }];
    expect(expandSelectionToMerges(merges, rng(1, 1, 1, 1))).toEqual(
      rng(0, 0, 1, 1),
    );
    expect(expandSelectionToMerges(merges, rng(1, 1, 1, 2))).toEqual(
      rng(0, 0, 3, 2),
    );
    expect(expandSelectionToMerges(merges, rng(3, 3, 3, 3))).toEqual(
      rng(3, 3, 3, 3),
    );
  });

  it("chèn trong khối thì nở, chèn trước thì dời", () => {
    expect(
      remapMerges([A1B2], { op: Op.INSERT_ROWS, index: 1, count: 2 }),
    ).toEqual([{ ...A1B2, rowSpan: 4 }]);
    expect(
      remapMerges([A1B2], { op: Op.INSERT_COLS, index: 0, count: 1 }),
    ).toEqual([{ ...A1B2, col: 1 }]);
  });

  it("xóa thì co, còn 1×1 hoặc hết thì bỏ", () => {
    const tall = { row: 0, col: 0, rowSpan: 3, colSpan: 1 };
    expect(
      remapMerges([tall], { op: Op.DELETE_ROWS, index: 1, count: 1 }),
    ).toEqual([{ ...tall, rowSpan: 2 }]);
    expect(
      remapMerges([tall], { op: Op.DELETE_ROWS, index: 0, count: 2 }),
    ).toBeUndefined();
    expect(
      remapMerges([A1B2], { op: Op.DELETE_COLS, index: 0, count: 2 }),
    ).toBeUndefined();
  });

  it("dời: khối nằm trọn thì đi theo, bị tách thì bỏ gộp", () => {
    expect(
      remapMerges([A1B2], { op: Op.MOVE_ROWS, index: 0, count: 2, to: 5 }),
    ).toEqual([{ ...A1B2, row: 3 }]);
    expect(
      remapMerges([A1B2], { op: Op.MOVE_ROWS, index: 1, count: 1, to: 5 }),
    ).toBeUndefined();
    expect(
      remapMerges([A1B2], { op: Op.MOVE_COLS, index: 3, count: 1, to: 0 }),
    ).toEqual([{ ...A1B2, col: 1 }]);
  });

  it("remapSheetExtras mang merges theo thao tác cấu trúc", () => {
    const s = sheet({ merges: [A1B2] });
    expect(
      remapSheetExtras(s, { op: Op.INSERT_ROWS, index: 0, count: 1 }).merges,
    ).toEqual([{ ...A1B2, row: 1 }]);
  });
});
