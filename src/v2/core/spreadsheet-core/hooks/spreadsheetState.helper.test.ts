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
    expect(off.columnFilters).toEqual({});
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
