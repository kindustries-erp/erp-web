import {
  copyCells,
  formatCellAddress,
  normalizeSelectionRange,
  type CellRawData,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

/** Bản sao nội bộ của vùng vừa copy: giữ công thức gốc để dán có dời tham chiếu. */
export interface SpreadsheetInternalClip {
  /** TSV đã ghi ra clipboard; chỉ dùng bản nội bộ khi text dán khớp chuỗi này. */
  text: string;
  rows: CellRawData[][];
  originRow: number;
  originCol: number;
}

/** TSV (giá trị hiển thị) của vùng chọn kèm ô gốc để dán công thức. */
export function buildSelectionClip(
  sheet: SpreadsheetSheet,
  selection: SelectionRange,
  evalMap: Record<string, EvaluatedCell>,
): SpreadsheetInternalClip {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(selection);
  const rows: CellRawData[][] = [];
  const lines: string[] = [];
  for (let r = minRow; r <= maxRow; r += 1) {
    const rowCells: CellRawData[] = [];
    const parts: string[] = [];
    for (let c = minCol; c <= maxCol; c += 1) {
      const addr = formatCellAddress(r, c);
      const cell = sheet.cells[addr] ?? { raw: "" };
      rowCells.push(cell);
      parts.push(evalMap[addr]?.display ?? cell.raw);
    }
    rows.push(rowCells);
    lines.push(parts.join("\t"));
  }
  return { text: lines.join("\n"), rows, originRow: minRow, originCol: minCol };
}

/** So TSV bỏ khác biệt xuống dòng (\r\n) và dòng trống cuối mà ứng dụng khác hay thêm. */
export function sameTsv(a: string, b: string): boolean {
  const norm = (s: string) => s.replace(/\r\n/g, "\n").replace(/\n$/, "");
  return norm(a) === norm(b);
}

/** Xóa nội dung (và style) các ô trong vùng chọn, dùng cho Cắt. */
export function removeSelectionCells(
  sheet: SpreadsheetSheet,
  selection: SelectionRange,
): SpreadsheetSheet {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(selection);
  const cells = copyCells(sheet.cells);
  for (let r = minRow; r <= maxRow; r += 1) {
    for (let c = minCol; c <= maxCol; c += 1) {
      delete cells[formatCellAddress(r, c)];
    }
  }
  return { ...sheet, cells };
}
