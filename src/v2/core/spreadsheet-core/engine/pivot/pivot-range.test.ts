import { describe, expect, it } from "vitest";
import { evaluateWorkbook } from "../workbook-evaluator";
import { buildPivot } from "./pivot-build";
import {
  changePivotSource,
  formatPivotRange,
  parsePivotRange,
  PivotRangeError as E,
} from "./pivot-range";
import { detectPivotRange } from "./pivot-source";
import { LABELS, pivotOf, pivotSheet, ROWS, sheetOf } from "./pivot.fixtures";

const other = sheetOf(
  "Chi tiết 2",
  ROWS.map((r) => r.slice(1)),
);
const sheets = [sheetOf("Data", ROWS), other, pivotSheet()];
const evaluated = evaluateWorkbook(sheets);
const parse = (text: string) =>
  parsePivotRange(text, sheets, evaluated, "Data");

describe("vùng nguồn pivot", () => {
  it("ghi và đọc lại tên sheet có dấu cách", () => {
    const range = { minRow: 0, maxRow: 7, minCol: 0, maxCol: 3 };
    const text = formatPivotRange(other.name, range);
    expect(text).toBe("'Chi tiết 2'!A1:D8");
    expect(parse(text)).toMatchObject({ sheet: { id: other.id }, range });
    expect(parse("chi tiết 2!d8:a1")).toMatchObject({ range });
    expect(formatPivotRange("Nguồn", range)).toBe("Nguồn!A1:D8");
  });

  it("chọn một phần bảng thì không tự nới; chọn hết thì dòng mới được tính", () => {
    const part = parse("A1:E4");
    expect(part).toMatchObject({ range: { maxRow: 3, exact: true } });
    if (part.error !== undefined) throw new Error(part.error);
    const count = (range: typeof part.range) =>
      buildPivot(pivotOf({ range }), sheets[0], evaluated.Data, LABELS).source
        ?.records.length;
    expect(count(part.range)).toBe(3);
    expect(count({ ...part.range, exact: undefined })).toBe(7);
    const all = parse("Data!$A$1:$E$8");
    expect(all.error === undefined && all.range.exact).toBeUndefined();
    const at = (row: number) => ({ row, col: 0 });
    expect(
      detectPivotRange(sheets[0], evaluated.Data, {
        start: at(0),
        end: { row: 4, col: 4 },
      })?.exact,
    ).toBe(true);
    expect(
      detectPivotRange(sheets[0], evaluated.Data, { start: at(2), end: at(2) })
        ?.exact,
    ).toBeUndefined();
  });

  it.each([
    ["abc", E.INVALID],
    ["", E.INVALID],
    ["Khác!A1:B5", E.SHEET_MISSING],
    ["Pivot!A1:B5", E.SHEET_IS_PIVOT],
    ["A1:E1", E.NO_DATA],
    ["A1", E.NO_DATA],
    ["J1:K9", E.NO_DATA],
    ["A900:E950", E.NO_DATA],
  ])("từ chối %s", (text, error) => {
    expect(parse(text).error).toBe(error);
  });

  it("trường tìm theo tên cột; cột không có thì bỏ và báo", () => {
    const moved = changePivotSource(
      pivotOf(),
      other,
      evaluated[other.id],
      { minRow: 0, maxRow: 7, minCol: 0, maxCol: 3 },
      "Cột",
    );
    expect(moved.dropped).toEqual(["Ngày"]);
    expect(moved.pivot).toMatchObject({
      sourceSheetId: other.id,
      rows: [{ col: 0, title: "Đối tượng" }],
      cols: [],
      values: [{ col: 3, title: "Số tiền" }],
    });
  });
});
