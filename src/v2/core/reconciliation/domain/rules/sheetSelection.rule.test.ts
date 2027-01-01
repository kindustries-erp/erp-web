import { describe, expect, it } from "vitest";
import type { SheetGridColumn } from "../types/sheetGrid.types";
import {
  cellInputText,
  hasEditableCell,
  planClear,
  planFillTo,
  planFill,
  planInput,
  planPaste,
  selectionStats,
  selectionToText,
  singleCell,
  type SheetGridContext,
} from "./sheetSelection.rule";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã", width: 1, format: "text" },
  { key: "amount", header: "Tiền", width: 1, format: "money" },
  { key: "date", header: "Ngày", width: 1, format: "date" },
  { key: "bank", header: "Sao kê", width: 1, format: "text" },
];
const context: SheetGridContext = {
  columns,
  rows: [
    {
      id: "a",
      cells: { code: "A", amount: 1500, date: "2026-12-31", bank: "S1" },
    },
    { id: "b", cells: { code: "B", amount: null, date: null, bank: null } },
    { id: "c", cells: { code: "C", amount: 20, date: null, bank: null } },
  ],
  // Hàng `c` không điền được ngày; sao kê S1 chỉ hàng `b` chọn được.
  describeCell: (row, key) => ({
    editable: key !== "code" && !(row === "c" && key === "date"),
  }),
  getEditor: (row, key) =>
    key === "amount"
      ? { type: "money" }
      : key === "date"
        ? { type: "date" }
        : {
            type: "select",
            options: row === "b" ? [{ value: "S1", label: "S1" }] : [],
          },
};
const range = (r1: number, c1: number, r2: number, c2: number) => ({
  start: { row: r1, col: c1 },
  end: { row: r2, col: c2 },
});

describe("sheetSelection.rule", () => {
  it("ô đang giữ chứng từ: chỉ đổi khi chọn đúng một ô", () => {
    const guarded: SheetGridContext = {
      ...context,
      describeCell: () => ({ editable: true, guarded: true }),
      getEditor: () => ({ type: "text" }),
    };
    const one = range(0, 3, 0, 3);
    expect(planClear(guarded, one).edits).toHaveLength(1);
    expect(planPaste(guarded, one, "S2").edits).toHaveLength(1);
    expect(planClear(guarded, range(0, 3, 1, 3))).toEqual({
      edits: [],
      skipped: 1,
    });
    // Dán cả vùng có ô trống không được gỡ chứng từ đang có.
    expect(planPaste(guarded, one, "\nS2")).toMatchObject({
      edits: [],
      skipped: 1,
    });
  });

  it("Ctrl+D chép hàng đầu, bỏ qua ô chỉ xem và chứng từ không chọn được", () => {
    expect(planFill(context, range(0, 1, 2, 3), "down")).toEqual({
      edits: [
        { rowId: "b", key: "amount", value: 1500 },
        { rowId: "b", key: "date", value: "2026-12-31" },
        { rowId: "b", key: "bank", value: "S1" },
        { rowId: "c", key: "amount", value: 1500 },
      ],
      skipped: 2,
    });
  });

  it("Ctrl+D một hàng chép từ ô ngay trên; hàng đầu thì không làm gì", () => {
    expect(planFill(context, singleCell({ row: 1, col: 1 }), "down")).toEqual({
      edits: [{ rowId: "b", key: "amount", value: 1500 }],
      skipped: 0,
    });
    expect(
      planFill(context, singleCell({ row: 0, col: 1 }), "down").edits,
    ).toEqual([]);
  });

  it("Ctrl+R sai kiểu thì bỏ qua", () => {
    expect(planFill(context, range(0, 1, 0, 2), "right")).toEqual({
      edits: [],
      skipped: 1,
    });
  });

  it("dán một ô vào vùng nhiều ô: điền cả vùng", () => {
    const plan = planPaste(context, range(0, 1, 2, 1), "7");
    expect(plan.edits.map((e) => [e.rowId, e.value])).toEqual([
      ["a", 7],
      ["b", 7],
      ["c", 7],
    ]);
  });

  it("dán quá cạnh bảng: vùng chọn không vượt ra ngoài", () => {
    const plan = planPaste(context, singleCell({ row: 2, col: 3 }), "x\ty\nz");
    expect(plan.skipped).toBe(3);
    expect(plan.range).toEqual(singleCell({ row: 2, col: 3 }));
  });

  it("Delete chỉ xóa ô điền được đang có chữ", () => {
    expect(planClear(context, range(0, 0, 1, 1))).toEqual({
      edits: [{ rowId: "a", key: "amount", value: null }],
      skipped: 2,
    });
  });

  it("Ctrl+; điền ngày, vào ô tiền thì bỏ qua", () => {
    expect(planInput(context, { row: 1, col: 2 }, "31/12/2026").edits).toEqual([
      { rowId: "b", key: "date", value: "2026-12-31" },
    ]);
    expect(planInput(context, { row: 1, col: 1 }, "31/12/2026").skipped).toBe(
      1,
    );
  });

  it("chép: tiền là số trơn, ngày kiểu Việt; thống kê bỏ ô trống", () => {
    expect(selectionToText(context, range(0, 1, 1, 2))).toBe(
      "1500\t31/12/2026\n\t",
    );
    expect(selectionStats(context, range(0, 0, 2, 1))).toEqual({
      count: 5,
      numericCount: 2,
      sum: 1520,
      avg: 760,
    });
    expect(selectionStats(context, singleCell({ row: 0, col: 1 }))).toBeNull();
  });

  it("kéo nút góc: lặp vùng nguồn, giữ nguyên nguồn, bỏ qua ô chỉ xem", () => {
    const plan = planFillTo(context, range(0, 0, 0, 1), range(0, 0, 2, 1));
    expect(plan.edits).toEqual([
      { rowId: "b", key: "amount", value: 1500 },
      { rowId: "c", key: "amount", value: 1500 },
    ]);
    expect(plan.skipped).toBe(2);
  });

  it("chữ lên thanh nhập và vùng có ô điền được", () => {
    expect(cellInputText(context, { row: 0, col: 1 })).toBe("1500");
    expect(cellInputText(context, { row: 0, col: 2 })).toBe("31/12/2026");
    expect(hasEditableCell(context, range(0, 0, 2, 0))).toBe(false);
    expect(hasEditableCell(context, range(0, 0, 2, 1))).toBe(true);
  });
});
