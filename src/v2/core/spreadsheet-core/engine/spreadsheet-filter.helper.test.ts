import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  hasActiveColumnFilters,
  rowPassesFilters,
} from "./spreadsheet-filter.helper";

const base: SpreadsheetSheet = {
  id: "s1",
  name: "Sheet1",
  rowCount: 5,
  colCount: 3,
  cells: {},
};
const display: Record<string, string> = { A2: "x", A3: "y", B2: "1", B3: "1" };
const get = (addr: string) => display[addr] ?? "";

describe("spreadsheet-filter.helper", () => {
  it("không có bộ lọc thì mọi dòng đều hiện", () => {
    expect(hasActiveColumnFilters(base)).toBe(false);
    expect(rowPassesFilters(base, 2, get)).toBe(true);
    expect(
      hasActiveColumnFilters({
        ...base,
        filterRow: 0,
        columnFilters: { 0: [] },
      }),
    ).toBe(false);
  });

  it("lọc theo giá trị hiển thị, dòng tiêu đề và phía trên luôn hiện", () => {
    const sheet = { ...base, filterRow: 0, columnFilters: { "0": ["x"] } };
    expect(hasActiveColumnFilters(sheet)).toBe(true);
    expect(rowPassesFilters(sheet, 0, get)).toBe(true);
    expect(rowPassesFilters(sheet, 1, get)).toBe(true);
    expect(rowPassesFilters(sheet, 2, get)).toBe(false);
  });

  it("nhiều cột lọc phải thỏa tất cả", () => {
    const sheet = {
      ...base,
      filterRow: 0,
      columnFilters: { "0": ["x", "y"], "1": ["2"] },
    };
    expect(rowPassesFilters(sheet, 1, get)).toBe(false);
  });

  it("các dòng sau filterRowEnd không bị ẩn khi lọc", () => {
    const sheet = {
      ...base,
      filterRow: 0,
      filterRowEnd: 2,
      columnFilters: { "0": ["x"] },
    };
    expect(rowPassesFilters(sheet, 2, get)).toBe(false);
    expect(rowPassesFilters(sheet, 3, get)).toBe(true);
    expect(rowPassesFilters(sheet, 4, get)).toBe(true);
  });
});
