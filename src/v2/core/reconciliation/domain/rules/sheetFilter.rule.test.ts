import { describe, expect, it } from "vitest";
import {
  NumberFilterOperator,
  V2_BLANK_VALUE,
} from "@/v2/shared/types/v2-table";
import type {
  SheetGridColumn,
  SheetGridFilter,
} from "../types/sheetGrid.types";
import {
  filterOfValue,
  matchSheetFilters,
  sheetFilterOptions,
  withSheetFilter,
} from "./sheetFilter.rule";
import { EMPTY_SHEET_VIEW } from "./sheetGrid.rule";

const [party, amount, date, rate]: SheetGridColumn[] = [
  { key: "party", header: "Đối tượng", width: 1, format: "text" },
  { key: "amount", header: "Tiền", width: 1, format: "money" },
  { key: "date", header: "Ngày", width: 1, format: "date" },
  { key: "rate", header: "Thuế", width: 1, format: "percent" },
];
const columns = [party, amount, date, rate];
const row = (id: string, ...v: (string | number | null)[]) => ({
  id,
  cells: { party: v[0], amount: v[1], date: v[2], rate: v[3] },
});
const rows = [
  row("a", "Thợ Sơn", 1_200_000, "2026-12-05", 0.08),
  row("b", "Khách A", null, null, 0.1),
  row("c", "", 50_000, "2026-12-31", 0.08),
];
const match = (key: string, filter: SheetGridFilter) =>
  matchSheetFilters(rows, columns, { [key]: filter })
    .map((r) => r.id)
    .join("");

describe("sheetFilter.rule", () => {
  it("tích giá trị, ô trống, khoảng tiền, khoảng ngày", () => {
    expect(match("party", { values: ["Thợ Sơn", V2_BLANK_VALUE] })).toBe("ac");
    expect(match("amount", { values: ["50000"] })).toBe("c");
    expect(
      match("amount", {
        operator: {
          operator: NumberFilterOperator.GREATER_THAN_OR_EQUAL,
          value: "100000",
        },
      }),
    ).toBe("a");
    expect(
      match("date", { dateRange: { from: "2026-12-10", to: "2026-12-31" } }),
    ).toBe("c");
    expect(match("rate", { values: ["8"] })).toBe("ac");
  });

  it("danh sách giá trị xếp theo kiểu cột, ô trống cuối, giữ giá trị đang tích", () => {
    const values = (c: SheetGridColumn, selected?: string[]) =>
      sheetFilterOptions(rows, c, selected).map((o) => o.value);
    expect(values(amount)).toEqual(["50000", "1200000", V2_BLANK_VALUE]);
    expect(values(party, ["Cũ"])).toEqual([
      "Cũ",
      "Khách A",
      "Thợ Sơn",
      V2_BLANK_VALUE,
    ]);
    expect(values(rate)).toEqual(["8", "10"]);
  });

  it("lọc theo giá trị ô khớp đúng hàng có giá trị đó", () => {
    for (const c of columns) {
      const ids = match(
        c.key,
        filterOfValue(c, rows[0].cells[c.key as "party"]),
      );
      expect(ids).toBe(c === rate ? "ac" : "a");
    }
    expect(match("amount", filterOfValue(amount, null))).toBe("b");
  });

  it("bỏ hết điều kiện của cột thì cột không còn trong bộ lọc", () => {
    const view = withSheetFilter(EMPTY_SHEET_VIEW, "party", { values: ["x"] });
    expect(view.filters).toEqual({ party: { values: ["x"] } });
    expect(withSheetFilter(view, "party", { values: [], search: " " })).toEqual(
      EMPTY_SHEET_VIEW,
    );
  });
});
