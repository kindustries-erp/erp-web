import { describe, expect, it } from "vitest";
import {
  createDefaultSheet,
  setColumnFilterValues,
  todayIsoDate,
  toggleFilterRow,
} from "./spreadsheetState.helper";

describe("spreadsheetState.helper filters", () => {
  it("toggles the filter row on and off, clearing column filters", () => {
    const on = toggleFilterRow(createDefaultSheet(1), 2);
    expect(on.filterRow).toBe(2);
    const withFilter = setColumnFilterValues(on, 0, ["A"]);
    expect(withFilter.columnFilters).toEqual({ "0": ["A"] });

    const off = toggleFilterRow(withFilter, 5);
    expect(off.filterRow).toBeNull();
    expect(off.filterRowEnd).toBeNull();
    expect(off.filterColRange).toBeNull();
    expect(off.columnFilters).toEqual({});
  });

  it("limits filterColRange and filterRowEnd to scanned range when toggling on a multi-row selection", () => {
    const sheet = createDefaultSheet(1);
    const on = toggleFilterRow(sheet, {
      start: { row: 2, col: 1 },
      end: { row: 6, col: 4 },
    });
    expect(on.filterRow).toBe(2);
    expect(on.filterRowEnd).toBe(6);
    expect(on.filterColRange).toEqual([1, 4]);

    const singleRow = toggleFilterRow(sheet, {
      start: { row: 2, col: 1 },
      end: { row: 2, col: 4 },
    });
    expect(singleRow.filterRow).toBe(2);
    expect(singleRow.filterRowEnd).toBeNull();
    expect(singleRow.filterColRange).toEqual([1, 4]);
  });

  it("removes a column filter when given null or an empty list", () => {
    const sheet = setColumnFilterValues(createDefaultSheet(1), 1, ["x"]);
    expect(setColumnFilterValues(sheet, 1, null).columnFilters).toEqual({});
    expect(setColumnFilterValues(sheet, 1, []).columnFilters).toEqual({});
  });

  it("formats today as YYYY-MM-DD", () => {
    expect(todayIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
