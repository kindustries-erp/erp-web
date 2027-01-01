import { copyCells } from "./copy-cells.helper";
import type {
  SelectionRange,
  SpreadsheetMerge,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import { formatCellAddress } from "./cell-address";
import {
  isMoveStructureOp,
  isRowStructureOp,
  remapSpan,
  type SpreadsheetStructureChange,
} from "./structure-ref-rewrite";

interface Box {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

const boxOf = (m: SpreadsheetMerge): Box => ({
  minRow: m.row,
  maxRow: m.row + m.rowSpan - 1,
  minCol: m.col,
  maxCol: m.col + m.colSpan - 1,
});

const rangeBox = (r: SelectionRange): Box => ({
  minRow: Math.min(r.start.row, r.end.row),
  maxRow: Math.max(r.start.row, r.end.row),
  minCol: Math.min(r.start.col, r.end.col),
  maxCol: Math.max(r.start.col, r.end.col),
});

const overlaps = (a: Box, b: Box) =>
  a.minRow <= b.maxRow &&
  b.minRow <= a.maxRow &&
  a.minCol <= b.maxCol &&
  b.minCol <= a.maxCol;

/** Vùng gộp chứa ô (row, col); null nếu ô không thuộc vùng gộp nào. */
export function findMergeAt(
  merges: SpreadsheetMerge[] | undefined,
  row: number,
  col: number,
): SpreadsheetMerge | null {
  for (const m of merges ?? []) {
    const b = boxOf(m);
    if (
      row >= b.minRow &&
      row <= b.maxRow &&
      col >= b.minCol &&
      col <= b.maxCol
    )
      return m;
  }
  return null;
}

/** Nới vùng chọn cho tới khi phủ trọn mọi vùng gộp giao với nó (giữ ô active ở `start`). */
export function expandSelectionToMerges(
  merges: SpreadsheetMerge[] | undefined,
  range: SelectionRange,
): SelectionRange {
  if (!merges?.length) return range;
  const box = rangeBox(range);
  let grown = true;
  while (grown) {
    grown = false;
    for (const m of merges) {
      const b = boxOf(m);
      if (!overlaps(box, b)) continue;
      const next = {
        minRow: Math.min(box.minRow, b.minRow),
        maxRow: Math.max(box.maxRow, b.maxRow),
        minCol: Math.min(box.minCol, b.minCol),
        maxCol: Math.max(box.maxCol, b.maxCol),
      };
      if (
        next.minRow !== box.minRow ||
        next.maxRow !== box.maxRow ||
        next.minCol !== box.minCol ||
        next.maxCol !== box.maxCol
      ) {
        Object.assign(box, next);
        grown = true;
      }
    }
  }
  // Giữ hướng quét: ô active nằm ở góc phía `start`, góc đối diện là `end`.
  const down = range.end.row >= range.start.row;
  const right = range.end.col >= range.start.col;
  return {
    start: {
      row: down ? box.minRow : box.maxRow,
      col: right ? box.minCol : box.maxCol,
    },
    end: {
      row: down ? box.maxRow : box.minRow,
      col: right ? box.maxCol : box.minCol,
    },
  };
}

/** Mép vùng gộp chứa `cell` theo hướng (dRow, dCol): điểm xuất phát khi bước mũi tên ra khỏi khối. */
export function mergeEdge(
  merges: SpreadsheetMerge[] | undefined,
  cell: { row: number; col: number },
  dRow: number,
  dCol: number,
): { row: number; col: number } {
  const m = findMergeAt(merges, cell.row, cell.col);
  if (!m) return cell;
  const b = boxOf(m);
  return {
    row: dRow > 0 ? b.maxRow : dRow < 0 ? b.minRow : cell.row,
    col: dCol > 0 ? b.maxCol : dCol < 0 ? b.minCol : cell.col,
  };
}

/** Gộp vùng có ô nào ngoài ô trên-trái đang chứa dữ liệu không (sẽ mất khi gộp). */
export function mergeWouldLoseData(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
): boolean {
  const b = rangeBox(range);
  for (let r = b.minRow; r <= b.maxRow; r += 1) {
    for (let c = b.minCol; c <= b.maxCol; c += 1) {
      if (r === b.minRow && c === b.minCol) continue;
      if (sheet.cells[formatCellAddress(r, c)]?.raw) return true;
    }
  }
  return false;
}

/** Gộp vùng chọn thành một khối: bỏ các vùng gộp giao nhau, xóa dữ liệu ô ngoài ô trên-trái. */
export function mergeRange(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
): SpreadsheetSheet {
  const b = rangeBox(range);
  if (b.minRow === b.maxRow && b.minCol === b.maxCol) return sheet;
  const cells = copyCells(sheet.cells);
  for (let r = b.minRow; r <= b.maxRow; r += 1) {
    for (let c = b.minCol; c <= b.maxCol; c += 1) {
      if (r === b.minRow && c === b.minCol) continue;
      delete cells[formatCellAddress(r, c)];
    }
  }
  const kept = (sheet.merges ?? []).filter((m) => !overlaps(boxOf(m), b));
  const merge: SpreadsheetMerge = {
    row: b.minRow,
    col: b.minCol,
    rowSpan: b.maxRow - b.minRow + 1,
    colSpan: b.maxCol - b.minCol + 1,
  };
  return { ...sheet, cells, merges: [...kept, merge] };
}

/** Hủy mọi vùng gộp giao với vùng chọn. */
export function unmergeRange(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
): SpreadsheetSheet {
  const b = rangeBox(range);
  const kept = (sheet.merges ?? []).filter((m) => !overlaps(boxOf(m), b));
  if (kept.length === (sheet.merges ?? []).length) return sheet;
  return { ...sheet, merges: kept.length ? kept : undefined };
}

/**
 * Vùng gộp sau chèn/xóa/dời dòng, cột: chèn bên trong thì nở, xóa thì co (hết thì bỏ);
 * dời làm khối bị tách (đổi kích thước) thì bỏ gộp. Khối còn 1×1 cũng bỏ.
 */
export function remapMerges(
  merges: SpreadsheetMerge[] | undefined,
  change: SpreadsheetStructureChange,
): SpreadsheetMerge[] | undefined {
  if (!merges?.length) return merges;
  const rowOp = isRowStructureOp(change.op);
  const next: SpreadsheetMerge[] = [];
  for (const m of merges) {
    const [a, len] = rowOp ? [m.row, m.rowSpan] : [m.col, m.colSpan];
    const span = remapSpan(a, a + len - 1, change);
    if (!span) continue;
    const nextLen = span[1] - span[0] + 1;
    if (isMoveStructureOp(change.op) && nextLen !== len) continue;
    const moved = rowOp
      ? { ...m, row: span[0], rowSpan: nextLen }
      : { ...m, col: span[0], colSpan: nextLen };
    if (moved.rowSpan > 1 || moved.colSpan > 1) next.push(moved);
  }
  return next.length ? next : undefined;
}
