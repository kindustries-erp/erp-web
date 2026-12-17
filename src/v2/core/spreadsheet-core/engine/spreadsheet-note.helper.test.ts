import { describe, expect, it } from "vitest";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import {
  setCellNote,
  SPREADSHEET_MAX_NOTE_LENGTH,
} from "./spreadsheet-note.helper";

const sheet = (cells: SpreadsheetSheet["cells"] = {}): SpreadsheetSheet => ({
  id: "s1",
  name: "S",
  rowCount: 5,
  colCount: 3,
  cells,
});

describe("setCellNote", () => {
  it("thêm ghi chú vào ô trống và ô có dữ liệu, cắt khoảng trắng và độ dài", () => {
    expect(setCellNote(sheet(), "b2", "  ghi chú ").cells.B2).toEqual({
      raw: "",
      note: "ghi chú",
    });
    const long = "x".repeat(SPREADSHEET_MAX_NOTE_LENGTH + 5);
    const next = setCellNote(sheet({ A1: { raw: "1" } }), "A1", long);
    expect(next.cells.A1.raw).toBe("1");
    expect(next.cells.A1.note).toHaveLength(SPREADSHEET_MAX_NOTE_LENGTH);
  });

  it("xóa ghi chú: ô chỉ có ghi chú thì bỏ hẳn, ô có dữ liệu thì giữ dữ liệu", () => {
    expect(
      setCellNote(sheet({ A1: { raw: "", note: "a" } }), "A1", "").cells,
    ).toEqual({});
    expect(
      setCellNote(sheet({ A1: { raw: "5", note: "a" } }), "A1", "").cells.A1,
    ).toEqual({ raw: "5" });
    const s = sheet();
    expect(setCellNote(s, "A1", "  ")).toBe(s);
  });
});
