import * as XLSX from "xlsx";
import type {
  CellRawData,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import { formatCellAddress } from "../engine/cell-address";
import {
  readCellData,
  readSheetStructure,
  writeSheetStructure,
} from "./xlsx-structure.helper";

const DEFAULT_ROWS = 50;
const DEFAULT_COLS = 20;

export async function importWorkbookFromFile(
  file: File,
): Promise<{ title: string; sheets: SpreadsheetSheet[] }> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, {
    type: "array",
    cellFormula: true,
    // Cần để SheetJS đọc `!rows`/`!cols` (dòng/cột ẩn, độ rộng cột).
    cellStyles: true,
  });
  const title = file.name.replace(/\.(xlsx|xls|csv)$/i, "") || "Imported";

  const sheets: SpreadsheetSheet[] = wb.SheetNames.slice(0, 10).map(
    (name, idx) => {
      const ws = wb.Sheets[name];
      const ref = ws["!ref"];
      const range = ref
        ? XLSX.utils.decode_range(ref)
        : { s: { r: 0, c: 0 }, e: { r: 0, c: 0 } };
      const rowCount = Math.min(500, Math.max(DEFAULT_ROWS, range.e.r + 10));
      const colCount = Math.min(52, Math.max(DEFAULT_COLS, range.e.c + 5));
      const cells: Record<string, CellRawData> = {};

      for (let r = range.s.r; r <= Math.min(range.e.r, 499); r += 1) {
        for (let c = range.s.c; c <= Math.min(range.e.c, 51); c += 1) {
          const addr = formatCellAddress(r, c);
          const cellObj = ws[addr] as XLSX.CellObject | undefined;
          if (!cellObj) continue;
          const data = readCellData(cellObj);
          if (data) cells[addr] = data;
        }
      }

      const colWidths: Record<string, number> = {};
      if (Array.isArray(ws["!cols"])) {
        ws["!cols"].forEach((colInfo, colIdx) => {
          if (colInfo?.wpx) colWidths[String(colIdx)] = colInfo.wpx;
          else if (colInfo?.wch)
            colWidths[String(colIdx)] = Math.round(colInfo.wch * 7.5);
        });
      }

      return {
        id: `sheet-${idx + 1}-${Date.now()}`,
        name: name.slice(0, 31) || `Sheet${idx + 1}`,
        rowCount,
        colCount,
        colWidths,
        cells,
        ...readSheetStructure(ws),
      };
    },
  );

  return {
    title,
    sheets:
      sheets.length > 0
        ? sheets
        : [
            {
              id: `sheet-1-${Date.now()}`,
              name: "Sheet1",
              rowCount: DEFAULT_ROWS,
              colCount: DEFAULT_COLS,
              cells: {},
            },
          ],
  };
}

export function downloadWorkbookFallback(
  title: string,
  sheets: SpreadsheetSheet[],
): void {
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const ws: XLSX.WorkSheet = {};
    let maxR = 0;
    let maxC = 0;
    for (const [addr, cell] of Object.entries(sheet.cells)) {
      if (!cell || (cell.raw === "" && !cell.note)) continue;
      const decoded = XLSX.utils.decode_cell(addr);
      maxR = Math.max(maxR, decoded.r);
      maxC = Math.max(maxC, decoded.c);
      if (cell.raw === "") continue;
      if (cell.raw.startsWith("=")) {
        ws[addr] = { t: "n", f: cell.raw.slice(1) };
      } else if (/^-?\d+(\.\d+)?$/.test(cell.raw.trim())) {
        ws[addr] = { t: "n", v: Number(cell.raw.trim()) };
      } else {
        ws[addr] = {
          t: "s",
          v: cell.raw.startsWith("'") ? cell.raw.slice(1) : cell.raw,
        };
      }
    }
    for (const m of sheet.merges ?? []) {
      maxR = Math.max(maxR, m.row + m.rowSpan - 1);
      maxC = Math.max(maxC, m.col + m.colSpan - 1);
    }
    writeSheetStructure(ws, sheet);
    ws["!ref"] = XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: maxR, c: maxC },
    });
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31) || "Sheet1");
  }
  const safeName = (title || "Bang-tinh-ca-nhan").replace(/[\\/:*?"<>|]/g, "_");
  XLSX.writeFile(wb, `${safeName}.xlsx`);
}
