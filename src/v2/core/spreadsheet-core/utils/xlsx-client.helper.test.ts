import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { importWorkbookFromFile } from "./xlsx-client.helper";

const fileOf = (sheets: number, rows: number, cols = 2) => {
  const wb = XLSX.utils.book_new();
  const data = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => r * 10 + c),
  );
  for (let i = 0; i < sheets; i += 1) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.aoa_to_sheet(i ? [[1]] : data),
      `S${i + 1}`,
    );
  }
  const buffer = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return {
    name: "thu.xlsx",
    arrayBuffer: () => Promise.resolve(buffer),
  } as unknown as File;
};

describe("importWorkbookFromFile", () => {
  it("nhận đủ 10.000 dòng, không báo bỏ", async () => {
    const { sheets, dropped } = await importWorkbookFromFile(fileOf(1, 10_000));
    expect(sheets[0].rowCount).toBe(10_000);
    expect(sheets[0].cells.B10000.raw).toBe("99991");
    expect(dropped).toEqual({ rows: 0, cols: 0, sheets: 0 });
  });

  it("vượt số dòng: đếm dòng bị bỏ", async () => {
    const { sheets, dropped } = await importWorkbookFromFile(fileOf(1, 10_030));
    expect(sheets[0].cells.A10001).toBeUndefined();
    expect(dropped).toEqual({ rows: 30, cols: 0, sheets: 0 });
  });

  it("vượt số cột, số sheet: đếm phần bị bỏ", async () => {
    const { sheets, dropped } = await importWorkbookFromFile(fileOf(12, 3, 54));
    expect(sheets).toHaveLength(10);
    expect(dropped).toEqual({ rows: 0, cols: 2, sheets: 2 });
  });
});
