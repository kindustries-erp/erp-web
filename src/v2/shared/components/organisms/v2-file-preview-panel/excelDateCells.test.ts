import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { showExcelDates } from "./excelDateCells";

describe("showExcelDates", () => {
  it("đổi ô ngày thành chữ, giữ nguyên số tiền và số tài khoản", () => {
    const source = XLSX.utils.aoa_to_sheet([[""]]);
    source["!ref"] = "A1:D1";
    source.A1 = { t: "n", v: 46359.375, z: "dd/mm/yyyy hh:mm:ss" };
    source.B1 = { t: "n", v: 46359, z: "dd/mm/yyyy" };
    source.C1 = { t: "n", v: 1234567.5, z: "#,##0.00" };
    source.D1 = { t: "n", v: 123456789012345 };
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, source, "s");
    const bytes = XLSX.write(book, { type: "array", bookType: "xlsx" });
    const sheet = XLSX.read(bytes, { type: "array", cellNF: true }).Sheets.s;
    showExcelDates(sheet, XLSX.SSF);
    expect(XLSX.utils.sheet_to_json(sheet, { header: 1 })).toEqual([
      ["03/12/2026 09:00:00", "03/12/2026", 1234567.5, 123456789012345],
    ]);
  });
});
