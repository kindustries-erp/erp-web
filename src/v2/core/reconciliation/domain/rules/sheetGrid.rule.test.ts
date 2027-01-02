import { describe, expect, it } from "vitest";
import type { SheetGridColumn } from "../types/sheetGrid.types";
import {
  EMPTY_SHEET_VIEW,
  applySheetView,
  coerceSheetValue,
  filterSheetOptions,
  formatSheetCell,
  newestFirst,
  parsePastedCells,
  sheetWindow,
  sumSheetRows,
} from "./sheetGrid.rule";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã", width: 100, format: "text" },
  { key: "amount", header: "Tiền", width: 100, format: "money", sum: true },
];
const rows = [
  { id: "a", cells: { code: "Thợ Sơn", amount: 1_200_000 } },
  { id: "b", cells: { code: "Khách A", amount: null } },
  { id: "c", cells: { code: "Khách B", amount: 50_000 } },
];
const ids = (list: { id: string }[]) => list.map((r) => r.id).join("");

describe("sheetGrid.rule", () => {
  it("hiện ô theo kiểu", () => {
    expect(formatSheetCell("2026-12-05", "date")).toBe("05/12/2026");
    expect(formatSheetCell(1_200_000, "money")).toBe("1.200.000");
    expect(formatSheetCell(0.08, "percent")).toBe("8%");
    expect(formatSheetCell(null, "money")).toBe("");
  });

  it("tìm không dấu, tìm số tiền có hoặc không dấu chấm", () => {
    const find = (q: string) =>
      ids(applySheetView(rows, columns, EMPTY_SHEET_VIEW, q));
    expect(find("tho son")).toBe("a");
    expect(find("1200000")).toBe("a");
    expect(find("1.200")).toBe("a");
  });

  it("lọc cột và sắp xếp, ô trống nằm cuối ở cả hai chiều", () => {
    const view = (direction: "asc" | "desc", filters = {}) =>
      ids(
        applySheetView(rows, columns, {
          sort: { key: "amount", direction },
          filters,
        }),
      );
    expect(view("asc")).toBe("cab");
    expect(view("desc")).toBe("acb");
    expect(view("asc", { code: { search: "khach" } })).toBe("cb");
  });

  it("hàng vừa điền ở lại dù không khớp bộ lọc hay ô tìm", () => {
    const view = { sort: null, filters: { code: { values: ["Thợ Sơn"] } } };
    expect(ids(applySheetView(rows, columns, view))).toBe("a");
    expect(
      ids(applySheetView(rows, columns, view, "sơn", (r) => r.id === "b")),
    ).toBe("ab");
  });

  it("cộng cột có tổng", () => {
    expect(sumSheetRows(rows, columns)).toEqual({ amount: 1_250_000 });
  });

  it("chỉ vẽ hàng đang thấy và phần đệm", () => {
    expect(sheetWindow(3400, 340, 34, 1000, 5)).toEqual({
      start: 95,
      end: 115,
    });
    expect(sheetWindow(9999, 340, 34, 3)).toEqual({ start: 3, end: 3 });
  });

  it("đọc bảng dán từ Excel", () => {
    expect(parsePastedCells("a\tb\r\nc\td\r\n")).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("đổi chữ dán thành giá trị; sai thì không nhận", () => {
    expect(coerceSheetValue({ type: "date" }, "5/12/2026")).toBe("2026-12-05");
    expect(coerceSheetValue({ type: "date" }, "31/02/2026")).toBeUndefined();
    expect(coerceSheetValue({ type: "money" }, "1.200.000 đ")).toBe(1_200_000);
    expect(coerceSheetValue({ type: "money" }, "-5")).toBeUndefined();
    const select = {
      type: "select" as const,
      options: [{ value: "Tiền mặt", label: "Tiền mặt" }],
    };
    expect(coerceSheetValue(select, "tiền mặt")).toBe("Tiền mặt");
    expect(coerceSheetValue(select, "séc")).toBeUndefined();
    expect(coerceSheetValue(select, " ")).toBeNull();
  });

  it("lọc lựa chọn theo mã, tên, số tiền", () => {
    const options = [
      { value: "1", label: "NH-1", description: "Khách A", search: "500000" },
      { value: "2", label: "NH-2", description: "Khách B" },
    ];
    expect(filterSheetOptions(options, "500.000")).toHaveLength(1);
    expect(filterSheetOptions(options, "khach")).toHaveLength(2);
  });

  it("ô tiền nhận phép tính số, từ chối tham chiếu ô và kết quả âm", () => {
    const money = { type: "money" } as const;
    expect(coerceSheetValue(money, "=1.200.000+300000")).toBe(1_500_000);
    expect(coerceSheetValue(money, "=A1+1")).toBeUndefined();
    expect(coerceSheetValue(money, "=1-5")).toBeUndefined();
    expect(coerceSheetValue({ type: "text" }, "=1+1")).toBe("=1+1");
  });

  it("mới nhất trước, cùng ngày thì mã lớn trước, thiếu ngày nằm cuối", () => {
    const items = [
      ["2026-08-01", "B9"],
      [null, "X"],
      ["2026-08-02", "A"],
      ["2026-08-01", "B10"],
    ];
    const sorted = newestFirst(
      items,
      (i) => i[0],
      (i) => i[1],
    );
    expect(sorted.map((i) => i[1])).toEqual(["A", "B10", "B9", "X"]);
  });

  it("dán tên cũ không kèm mã tài khoản vẫn nhận", () => {
    const editor = {
      type: "select" as const,
      options: [{ value: "p", label: "331 - Trả NCC", aliases: ["Trả NCC"] }],
    };
    expect(coerceSheetValue(editor, "trả ncc")).toBe("p");
    expect(coerceSheetValue(editor, "331 - trả ncc")).toBe("p");
    expect(coerceSheetValue(editor, "331")).toBeUndefined();
  });
});
