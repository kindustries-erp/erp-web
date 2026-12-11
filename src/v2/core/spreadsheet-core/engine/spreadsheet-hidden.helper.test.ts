import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  hiddenBlockAt,
  hiddenSet,
  setHidden,
  stepVisible,
} from "./spreadsheet-hidden.helper";

const sheet = (extra: Partial<SpreadsheetSheet> = {}): SpreadsheetSheet => ({
  id: "s1",
  name: "S",
  rowCount: 5,
  colCount: 3,
  cells: {},
  ...extra,
});

describe("spreadsheet-hidden.helper", () => {
  it("ẩn rồi hiện một khoảng dòng, giữ danh sách sắp tăng", () => {
    const hidden = setHidden(sheet({ hiddenRows: [4] }), "row", 2, 1, true);
    expect(hidden.hiddenRows).toEqual([1, 2, 4]);
    const shown = setHidden(hidden, "row", 0, 4, false);
    expect(shown.hiddenRows).toBeUndefined();
  });

  it("không cho ẩn hết mọi cột", () => {
    const s = sheet();
    expect(setHidden(s, "col", 0, 2, true)).toBe(s);
    expect(setHidden(s, "col", 0, 1, true).hiddenCols).toEqual([0, 1]);
  });

  it("tìm khối ẩn liền nhau", () => {
    const set = hiddenSet(sheet({ hiddenRows: [1, 2, 4] }), "row");
    expect(hiddenBlockAt(set, 2)).toEqual([1, 2]);
    expect(hiddenBlockAt(set, 3)).toBeNull();
  });

  it("bước qua dòng ẩn, đứng yên khi không còn dòng hiện", () => {
    const hid = new Set([1, 2]);
    const isHidden = (i: number) => hid.has(i);
    expect(stepVisible(0, 1, 5, isHidden)).toBe(3);
    expect(stepVisible(3, -1, 5, isHidden)).toBe(0);
    const tail = new Set([3, 4]);
    expect(stepVisible(2, 1, 5, (i) => tail.has(i))).toBe(2);
    expect(stepVisible(4, 0, 5, (i) => tail.has(i))).toBe(2);
  });
});
