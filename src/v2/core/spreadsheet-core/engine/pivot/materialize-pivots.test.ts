import { describe, expect, it } from "vitest";
import { SpreadsheetStructureOp as Op } from "../../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../../domain/types/spreadsheet.types";
import { applyStructureChange } from "../structure-edit.helper";
import { materializePivots } from "./materialize-pivots";
import { PivotIssueCode } from "./pivot-build";
import {
  createPivotConfig,
  detachPivot,
  pivotDrillCells,
  pivotDrillRecords,
} from "./pivot-sheet-ops";
import { detectPivotRange } from "./pivot-source";
import {
  lastOf,
  LABELS,
  pivotOf,
  pivotSheet,
  ROWS,
  sheetOf,
} from "./pivot.fixtures";

const run = (sheets: SpreadsheetSheet[]) => materializePivots(sheets, LABELS);
const data = sheetOf("Data", ROWS);
const at = (row: number, col: number) => ({
  start: { row, col },
  end: { row, col },
});

describe("materializePivots", () => {
  it("không có pivot thì trả nguyên danh sách sheet", () => {
    const sheets = [data];
    expect(run(sheets).sheets).toBe(sheets);
  });

  it("dựng ô, cố định tiêu đề, và công thức sheet khác trỏ vào pivot tính được", () => {
    const report = sheetOf("Report", [["=Pivot!F6*2"]]);
    const { sheets, evaluated } = run([data, pivotSheet(), report]);
    expect(sheets[1].cells.F6.raw).toBe("5020000");
    expect(sheets[1].freezeRow).toBe(1);
    expect(evaluated.Pivot.F6.display).toBe("5.020.000");
    expect(evaluated.Report.A1.value).toBe(10040000);
  });

  it("sửa nguồn thì pivot đổi; sửa sheet khác thì dùng lại kết quả", () => {
    const pivot = pivotSheet();
    const first = run([data, pivot]);
    const edited = {
      ...data,
      cells: { ...data.cells, E2: { raw: "1200001" } },
    };
    expect(run([edited, pivot]).sheets[1].cells.F6.raw).toBe("5020001");
    const other = sheetOf("Other", [["1"]]);
    run([data, pivot]);
    expect(run([data, pivot, other]).pivots.Pivot.layout?.cells).toEqual(
      first.pivots.Pivot.layout?.cells,
    );
  });

  it("nguồn có công thức lấy số từ sheet khác thì luôn tính lại", () => {
    const rows = ROWS.map((r) => [...r]);
    rows[1][4] = "=Rate!A1";
    const source = sheetOf("Data", rows);
    const pivot = pivotSheet();
    const total = (rate: string) =>
      run([source, pivot, sheetOf("Rate", [[rate]])]).sheets[1].cells.F6.raw;
    expect(total("1")).toBe("3820001");
    expect(total("2")).toBe("3820002");
  });

  it("nguồn lấy số từ chính pivot: báo vòng lặp, không ra số sai", () => {
    const rows = ROWS.map((r) => [...r]);
    rows[1][4] = "=Pivot!F6";
    const { pivots, sheets } = run([sheetOf("Data", rows), pivotSheet()]);
    expect(pivots.Pivot.issue?.code).toBe(PivotIssueCode.CIRCULAR);
    expect(sheets[1].cells).toEqual({});
  });

  it("mất sheet nguồn: báo lý do; chuyển thành bảng thường thì giữ số", () => {
    expect(run([pivotSheet()]).pivots.Pivot.issue?.code).toBe(
      PivotIssueCode.SOURCE_MISSING,
    );
    const built = run([data, pivotSheet()]).sheets[1];
    const plain = detachPivot(built);
    expect(plain.pivot).toBeUndefined();
    expect(run([plain]).evaluated.Pivot.F6.value).toBe(5020000);
  });
});

describe("thao tác với sheet nguồn", () => {
  const total = (sheets: SpreadsheetSheet[]) =>
    lastOf(lastOf(Object.values(run(sheets).pivots)[0].layout?.cells))?.raw;
  const change = (op: Op, index: number, count: number, to?: number) =>
    applyStructureChange([data, pivotSheet()], "Data", {
      op,
      index,
      count,
      to,
    });

  it.each([
    ["chèn cột trước vùng nguồn", Op.INSERT_COLS, 0, 2, undefined],
    ["chèn dòng trên tiêu đề", Op.INSERT_ROWS, 0, 3, undefined],
    ["dời dòng cuối lên trên", Op.MOVE_ROWS, 7, 1, 2],
    ["dời cột giá trị lên đầu", Op.MOVE_COLS, 4, 1, 0],
    ["xóa cột không dùng", Op.DELETE_COLS, 3, 1, undefined],
  ])("%s: tổng không đổi", (_name, op, index, count, to) => {
    expect(total(change(op, index, count, to))).toBe("5020000");
  });

  it("xóa cột giá trị thì trường đó rời khỏi cấu hình", () => {
    const [, pivot] = change(Op.DELETE_COLS, 4, 1);
    expect(pivot.pivot?.values).toEqual([]);
  });

  it("không chèn xóa trực tiếp trên sheet pivot", () => {
    const sheets = [data, pivotSheet()];
    expect(
      applyStructureChange(sheets, "Pivot", {
        op: Op.INSERT_ROWS,
        index: 0,
        count: 1,
      }),
    ).toBe(sheets);
  });
});

describe("tạo pivot và xem dòng gốc", () => {
  const evalMap = run([data]).evaluated.Data;

  it("nhận bảng quanh ô đang đứng hoặc vùng đang chọn", () => {
    const whole = { minRow: 0, maxRow: 7, minCol: 0, maxCol: 4 };
    expect(detectPivotRange(data, evalMap, at(3, 2))).toEqual(whole);
    const columns = { start: { row: 0, col: 1 }, end: { row: 59, col: 4 } };
    expect(detectPivotRange(data, evalMap, columns)).toEqual({
      ...whole,
      minCol: 1,
    });
    expect(detectPivotRange(data, evalMap, at(30, 10))).toBeNull();
  });

  it("cấu hình đầu: Hàng là cột chữ, Giá trị là tổng cột số", () => {
    const pivot = createPivotConfig(data, evalMap, pivotOf().range, "Cột");
    expect(pivot.rows).toEqual([{ col: 1, title: "Đối tượng" }]);
    expect(pivot.values[0]).toMatchObject({ col: 4, aggregate: "sum" });
  });

  it("nhiều cột số: chọn cột có tổng lớn nhất, không chọn số thứ tự hay cột toàn 0", () => {
    const sheet = sheetOf("S", [
      ["STT", "Tên", "Tiền", "Thiếu"],
      ["1", "A", "500000", "0"],
      ["2", "B", "300000", "0"],
    ]);
    const pivot = createPivotConfig(
      sheet,
      run([sheet]).evaluated.S,
      { minRow: 0, maxRow: 2, minCol: 0, maxCol: 3 },
      "Cột",
    );
    expect(pivot.rows[0].col).toBe(1);
    expect(pivot.values[0].col).toBe(2);
  });

  it("dòng gốc cộng lại đúng bằng số trong ô, ở mọi ô", () => {
    const pivot = pivotOf({
      rows: [
        { col: 1, title: "Đối tượng" },
        { col: 3, title: "Hạng mục" },
      ],
      filters: [{ col: 2, title: "Loại", excluded: ["thu"] }],
    });
    const result = run([data, pivotSheet(pivot)]).pivots.Pivot;
    let checked = 0;
    result.layout?.cells.forEach((line, row) =>
      line.forEach((cell, col) => {
        const records = pivotDrillRecords(result, row, col);
        if (!records) return;
        const sum = records.reduce((s, r) => s + Number(r.cell(4)?.value), 0);
        expect(sum).toBe(Number(cell.raw || 0));
        checked += 1;
      }),
    );
    expect(checked).toBeGreaterThan(20);
    expect(pivotDrillRecords(result, 0, 2)).toBeNull();
    expect(pivotDrillRecords(result, 2, 0)).toBeNull();
  });

  it("sheet chi tiết có tiêu đề và giữ định dạng", () => {
    const result = run([data, pivotSheet()]).pivots.Pivot;
    const records = pivotDrillRecords(result, 3, 1) ?? [];
    const detail = pivotDrillCells(result, records);
    expect(detail.cells.B1.raw).toBe("Đối tượng");
    expect(detail.cells.E2.raw).toBe("1200000");
    expect(detail.cells.A3).toBeUndefined();
  });
});
