import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  readCellData,
  readSheetStructure,
  writeSheetStructure,
} from "./xlsx-structure.helper";

const sheet: SpreadsheetSheet = {
  id: "s1",
  name: "S",
  rowCount: 20,
  colCount: 6,
  colWidths: { "2": 150 },
  hiddenRows: [3],
  hiddenCols: [2],
  merges: [{ row: 0, col: 0, rowSpan: 2, colSpan: 2 }],
  cells: {
    A1: { raw: "Tiêu đề" },
    B5: { raw: "7", note: "Kiểm tra lại" },
    D6: { raw: "", note: "Chỉ có ghi chú" },
  },
};

/** Ghi ra file .xlsx trong bộ nhớ rồi đọc lại, như Excel mở file. */
function roundTrip(): XLSX.WorkSheet {
  const ws: XLSX.WorkSheet = {
    A1: { t: "s", v: "Tiêu đề" },
    B5: { t: "n", v: 7 },
  };
  writeSheetStructure(ws, sheet);
  ws["!ref"] = "A1:D6";
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "S");
  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return XLSX.read(buf, { type: "array", cellStyles: true }).Sheets.S;
}

describe("xlsx-structure.helper", () => {
  it("round-trip giữ dòng/cột ẩn và vùng gộp", () => {
    expect(readSheetStructure(roundTrip())).toEqual({
      hiddenRows: [3],
      hiddenCols: [2],
      merges: [{ row: 0, col: 0, rowSpan: 2, colSpan: 2 }],
    });
  });

  it("round-trip giữ ghi chú, kể cả ô chỉ có ghi chú", () => {
    const ws = roundTrip();
    expect(readCellData(ws.B5)).toEqual({ raw: "7", note: "Kiểm tra lại" });
    expect(readCellData(ws.D6)).toEqual({ raw: "", note: "Chỉ có ghi chú" });
    expect(readCellData(ws.A1)).toEqual({ raw: "Tiêu đề" });
  });

  it("bỏ vùng gộp 1×1 và cắt vùng vượt giới hạn 10.000×52", () => {
    const ws: XLSX.WorkSheet = {
      "!merges": [
        { s: { r: 1, c: 1 }, e: { r: 1, c: 1 } },
        { s: { r: 9998, c: 0 }, e: { r: 10_100, c: 0 } },
      ],
    };
    expect(readSheetStructure(ws).merges).toEqual([
      { row: 9998, col: 0, rowSpan: 2, colSpan: 1 },
    ]);
  });
});
