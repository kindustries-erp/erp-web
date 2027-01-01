// @vitest-environment node
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SpreadsheetCellFormat } from "../../domain/enums/spreadsheet.enum";
import type { SpreadsheetSheet } from "../../domain/types/spreadsheet.types";
import { ROWS, sheetOf } from "../../engine/pivot/pivot.fixtures";
import { evaluateWorkbook } from "../../engine/workbook-evaluator";
import { groupPdfColumns, layoutPdfPages, PDF_MIN_FONT } from "./pdfLayout";
import { createTextMeasure, pdfColor, wrapText } from "./pdfText";
import { buildSheetCsv, CsvSeparator } from "./sheetCsv";
import { buildSheetsPdf, PdfOrientation } from "./sheetPdf";
import { buildSheetView } from "./sheetView";

const viewOf = (sheet: SpreadsheetSheet) =>
  buildSheetView(sheet, evaluateWorkbook([sheet])[sheet.id]);
const measure = createTextMeasure(() => 0.5);
const AREA = { width: 780, height: 500 };

describe("CSV", () => {
  it("chỉ dòng cột đang hiện; BOM; số thập phân theo dấu ngăn", () => {
    const view = viewOf(
      sheetOf(
        "Data",
        [
          ["Tên", "Ẩn", "Số"],
          ["Thợ sơn; A", "x", "1234.5"],
          ["bỏ", "x", "9"],
          ['Nói "gấp"', "x", "-7"],
        ],
        { hiddenCols: [1], hiddenRows: [2] },
      ),
    );
    expect(buildSheetCsv(view, CsvSeparator.SEMICOLON)).toBe(
      '\uFEFFTên;Số\r\n"Thợ sơn; A";"1234,5"\r\n"Nói ""gấp""";-7',
    );
    expect(buildSheetCsv(view, CsvSeparator.COMMA)).toContain(",1234.5\r\n");
  });

  it("chữ giống công thức được thêm nháy; kết quả công thức là số", () => {
    const csv = buildSheetCsv(
      viewOf(sheetOf("Data", [["'=HYPERLINK(1)", "@a", "=1+2", "-5"]])),
      CsvSeparator.SEMICOLON,
    );
    expect(csv.slice(1)).toBe("'=HYPERLINK(1);'@a;3;-5");
  });

  it("dòng đang lọc không vào file", () => {
    const view = viewOf(
      sheetOf("Data", ROWS, { filterRow: 0, columnFilters: { "2": ["Thu"] } }),
    );
    expect(view.rowCount).toBe(3);
  });
});

describe("bố cục PDF", () => {
  it("bảng vừa thì thu cho khít; quá rộng thì tách nhóm và lặp cột đầu", () => {
    expect(groupPdfColumns([100, 100], 0, 780)).toEqual({
      groups: [[0, 1]],
      scale: 1,
    });
    const { groups, scale } = groupPdfColumns(Array(30).fill(112), 2, 780);
    expect(groups.length).toBeGreaterThan(1);
    expect(scale * 9).toBeGreaterThanOrEqual(PDF_MIN_FONT);
    groups.slice(1).forEach((g) => expect(g.slice(0, 2)).toEqual([0, 1]));
    expect([...new Set(groups.flat())]).toHaveLength(30);
  });

  it("đủ mọi dòng, mỗi trang có dòng tên cột, không tràn trang", () => {
    const rows = [
      ["Mã", "Diễn giải"],
      ...Array.from({ length: 200 }, (_, i) => [
        `M${i}`,
        i % 7 ? "ngắn" : "một câu rất dài phải xuống dòng ".repeat(4).trim(),
      ]),
    ];
    const pages = [
      ...layoutPdfPages(
        viewOf(sheetOf("D", rows, { rowCount: 300 })),
        AREA,
        measure,
      ),
    ];
    expect(pages.length).toBeGreaterThan(3);
    const seen: string[] = [];
    for (const page of pages) {
      expect(page.cells[0].lines[0].text).toBe("Mã");
      for (const c of page.cells)
        expect(c.y + c.height).toBeLessThanOrEqual(AREA.height + 0.01);
      seen.push(
        ...page.cells
          .filter((c) => c.x === 0)
          .map((c) => c.lines[0].text)
          .filter((t) => t !== "Mã"),
      );
    }
    expect(seen).toEqual(rows.slice(1).map((r) => r[0]));
    expect(pages[pages.length - 1].done).toBe(201);
  });

  it("ô gộp phủ đúng dòng cột; số dài thu chữ thay vì cắt", () => {
    const sheet = sheetOf(
      "D",
      [["Gộp", "", "c"], ["", "", "d"], ["99999999999999"]],
      {
        merges: [{ row: 0, col: 0, rowSpan: 2, colSpan: 2 }],
        colWidths: { "0": 40 },
      },
    );
    sheet.cells.A3.style = { format: SpreadsheetCellFormat.NUMBER };
    const [page] = [...layoutPdfPages(viewOf(sheet), AREA, measure)];
    const at = (text: string) =>
      page.cells.find((c) => c.lines[0].text === text)!;
    expect(at("Gộp").width).toBeCloseTo((40 + 112) * 0.75);
    expect(at("Gộp").height).toBeCloseTo(at("c").height * 2);
    expect(at("99.999.999.999.999").fontSize).toBeLessThan(9);
  });

  it("xuống dòng không mất chữ; đổi màu giao diện sang màu in", () => {
    const len = (s: string) => s.length;
    expect(wrapText("ab cde fghijklm", 5, len, 9).join("|")).toBe(
      "ab|cde|fghij|klm",
    );
    expect(wrapText("a b c d", 1, len, 2)).toEqual(["a", "b…"]);
    expect(pdfColor("#fee2e2")).toEqual([254, 226, 226]);
    expect(pdfColor("var(--foreground)")).toBeNull();
  });
});

describe("file PDF thật", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", async (url: string) => {
      const file = readFileSync(`public${url}`);
      return new Response(new Uint8Array(file));
    });
  });
  const options = {
    title: "Đối soát ví dụ",
    orientation: PdfOrientation.LANDSCAPE,
    subtitle: (name: string) => `Sheet ${name}`,
    pageLabel: (page: number, total: number) => `Trang ${page}/${total}`,
  };

  it("mỗi sheet sang trang mới", async () => {
    const blob = await buildSheetsPdf({
      ...options,
      views: [viewOf(sheetOf("A", ROWS)), viewOf(sheetOf("B", ROWS))],
    });
    const raw = Buffer.from(await blob.arrayBuffer()).toString("latin1");
    expect(raw.startsWith("%PDF-")).toBe(true);
    expect(raw.match(/\/Type \/Page\b(?!s)/g)).toHaveLength(2);
  });

  it("hủy giữa chừng thì dừng", async () => {
    const stop = new AbortController();
    const rows = Array.from({ length: 1500 }, (_, i) =>
      Array.from({ length: 10 }, (_, c) => `Ô ${i}-${c}`),
    );
    await expect(
      buildSheetsPdf({
        ...options,
        views: [viewOf(sheetOf("A", rows, { rowCount: 1500 }))],
        onProgress: () => stop.abort(),
        signal: stop.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
