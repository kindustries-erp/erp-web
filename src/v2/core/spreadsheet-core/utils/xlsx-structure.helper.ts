import * as XLSX from "xlsx";
import type {
  CellRawData,
  SpreadsheetMerge,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import {
  SPREADSHEET_MAX_COLS as MAX_COLS,
  SPREADSHEET_MAX_ROWS as MAX_ROWS,
} from "../domain/spreadsheet.constants";
import { SPREADSHEET_MAX_NOTE_LENGTH } from "../engine/spreadsheet-note.helper";

/** Tác giả ghi chú khi xuất (Excel cần trường này). */
const NOTE_AUTHOR = "ERP";

type SheetStructure = Pick<
  SpreadsheetSheet,
  "hiddenRows" | "hiddenCols" | "merges"
>;

const hiddenIndexes = (
  list: Array<{ hidden?: boolean } | undefined> | undefined,
  max: number,
) => {
  const out = (list ?? []).flatMap((info, i) =>
    info?.hidden && i < max ? [i] : [],
  );
  return out.length ? out : undefined;
};

/** Đọc dòng/cột ẩn và vùng gộp của worksheet SheetJS (theo giới hạn chung). */
export function readSheetStructure(ws: XLSX.WorkSheet): SheetStructure {
  const merges: SpreadsheetMerge[] = (ws["!merges"] ?? [])
    .filter((m) => m.s.r < MAX_ROWS && m.s.c < MAX_COLS)
    .map((m) => ({
      row: m.s.r,
      col: m.s.c,
      rowSpan: Math.min(m.e.r, MAX_ROWS - 1) - m.s.r + 1,
      colSpan: Math.min(m.e.c, MAX_COLS - 1) - m.s.c + 1,
    }))
    .filter((m) => m.rowSpan > 1 || m.colSpan > 1);
  return {
    hiddenRows: hiddenIndexes(ws["!rows"], MAX_ROWS),
    hiddenCols: hiddenIndexes(ws["!cols"], MAX_COLS),
    merges: merges.length ? merges : undefined,
  };
}

/** Ghi chú (comment) của ô SheetJS thành text thuần, tối đa 1000 ký tự. */
export function readCellNote(cell: XLSX.CellObject): string | undefined {
  const text = (cell.c ?? [])
    .map((c) => c.t ?? "")
    .join("\n")
    .trim();
  return text ? text.slice(0, SPREADSHEET_MAX_NOTE_LENGTH) : undefined;
}

/** Ghi dòng/cột ẩn, vùng gộp và ghi chú của sheet vào worksheet SheetJS. */
export function writeSheetStructure(
  ws: XLSX.WorkSheet,
  sheet: SpreadsheetSheet,
): void {
  if (sheet.merges?.length) {
    ws["!merges"] = sheet.merges.map((m) => ({
      s: { r: m.row, c: m.col },
      e: { r: m.row + m.rowSpan - 1, c: m.col + m.colSpan - 1 },
    }));
  }
  if (sheet.hiddenRows?.length) {
    const rows: XLSX.RowInfo[] = [];
    for (const r of sheet.hiddenRows) rows[r] = { hidden: true };
    ws["!rows"] = rows;
  }
  const cols: XLSX.ColInfo[] = [];
  for (const [key, width] of Object.entries(sheet.colWidths ?? {}))
    cols[Number(key)] = { wpx: width };
  for (const c of sheet.hiddenCols ?? [])
    cols[c] = { ...cols[c], hidden: true };
  if (cols.length) ws["!cols"] = cols;
  for (const [addr, cell] of Object.entries(sheet.cells)) {
    if (!cell?.note) continue;
    const target: XLSX.CellObject = ws[addr] ?? { t: "s", v: "" };
    const comments = [{ a: NOTE_AUTHOR, t: cell.note }] as XLSX.Comments;
    comments.hidden = true;
    target.c = comments;
    ws[addr] = target;
  }
}

/** Ô nhập từ SheetJS: giá trị/công thức kèm ghi chú; null nếu không có gì. */
export function readCellData(cell: XLSX.CellObject): CellRawData | null {
  const raw = cell.f
    ? `=${cell.f}`
    : cell.v !== undefined && cell.v !== null
      ? String(cell.v)
      : "";
  const note = readCellNote(cell);
  if (!raw && !note) return null;
  return note ? { raw, note } : { raw };
}
