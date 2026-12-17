import {
  FormulaErrorCode,
  SpreadsheetStructureOp,
} from "../domain/enums/spreadsheet.enum";
import { colLettersToIndex, formatCellAddress } from "./cell-address";

/**
 * Một thao tác chèn/xóa/dời: `index` 0-based, `count` ≥ 1.
 * Với MOVE_*: `to` là chỗ chèn khối tính theo chỉ số gốc (0..tổng), nằm ngoài khối nguồn.
 */
export interface SpreadsheetStructureChange {
  op: SpreadsheetStructureOp;
  index: number;
  count: number;
  to?: number;
}

const REF_RE =
  /^(?:('[^']+'|[A-Za-z0-9_.À-ỹ-]+)!)?(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?::(\$?)([A-Za-z]{1,3})(\$?)(\d+))?(?![A-Za-z0-9_(])/;

export const isRowStructureOp = (op: SpreadsheetStructureOp) =>
  op === SpreadsheetStructureOp.INSERT_ROWS ||
  op === SpreadsheetStructureOp.DELETE_ROWS ||
  op === SpreadsheetStructureOp.MOVE_ROWS;

export const isMoveStructureOp = (op: SpreadsheetStructureOp) =>
  op === SpreadsheetStructureOp.MOVE_ROWS ||
  op === SpreadsheetStructureOp.MOVE_COLS;

const isRowOp = isRowStructureOp;

const isInsert = (op: SpreadsheetStructureOp) =>
  op === SpreadsheetStructureOp.INSERT_ROWS ||
  op === SpreadsheetStructureOp.INSERT_COLS;

/** Vị trí mới của một chỉ số; `null` khi bị xóa. */
export function remapIndex(
  i: number,
  change: SpreadsheetStructureChange,
): number | null {
  const { index, count, op } = change;
  if (isMoveStructureOp(op)) return remapMovedIndex(i, change);
  if (isInsert(op)) return i >= index ? i + count : i;
  if (i < index) return i;
  if (i >= index + count) return i - count;
  return null;
}

/** Hoán vị khi dời khối `[index, index+count)` tới chỗ chèn `to`. */
function remapMovedIndex(
  i: number,
  change: SpreadsheetStructureChange,
): number {
  const { index, count } = change;
  const to = change.to ?? index;
  const end = index + count;
  if (to > end) {
    if (i >= index && i < end) return i + (to - end);
    if (i >= end && i < to) return i - count;
    return i;
  }
  if (to < index) {
    if (i >= index && i < end) return i - (index - to);
    if (i >= to && i < index) return i + count;
  }
  return i;
}

/** Khoảng [a, b] sau thao tác; `null` khi cả khoảng bị xóa. Vùng chứa chỗ chèn thì nở ra, chứa chỗ xóa thì co lại. */
export function remapSpan(
  a: number,
  b: number,
  change: SpreadsheetStructureChange,
): [number, number] | null {
  if (isMoveStructureOp(change.op)) {
    // Mỗi đầu mút đi theo ô của nó (như Excel khi cắt-chèn dòng/cột).
    const na = remapMovedIndex(a, change);
    const nb = remapMovedIndex(b, change);
    return [Math.min(na, nb), Math.max(na, nb)];
  }
  if (isInsert(change.op)) {
    const na = a >= change.index ? a + change.count : a;
    const nb = b >= change.index ? b + change.count : b;
    return [na, nb];
  }
  const end = change.index + change.count;
  const na = a < change.index ? a : a >= end ? a - change.count : change.index;
  const nb =
    b < change.index ? b : b >= end ? b - change.count : change.index - 1;
  return nb < na ? null : [na, nb];
}

const sameSheet = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

const unquote = (name: string) =>
  name.startsWith("'") ? name.slice(1, -1) : name;

/**
 * Viết lại tham chiếu trong công thức sau khi chèn/xóa/dời dòng, cột ở `targetSheetName`.
 * `ownerSheetName`: sheet chứa công thức (tham chiếu không ghi tên sheet thuộc sheet này).
 * Dời cả tham chiếu có `$` (giống Excel), giữ dấu `$`; tham chiếu bị xóa thành `#REF!`.
 */
export function rewriteFormulaForStructure(
  formula: string,
  change: SpreadsheetStructureChange,
  ownerSheetName: string,
  targetSheetName: string,
): string {
  if (!formula.startsWith("=")) return formula;
  const rowOp = isRowOp(change.op);
  let out = "";
  let inQuotes = false;
  let i = 0;
  while (i < formula.length) {
    const ch = formula[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      out += ch;
      i += 1;
      continue;
    }
    const prev = formula[i - 1];
    const m =
      !inQuotes && (i === 0 || !/[A-Za-z0-9_.$]/.test(prev))
        ? REF_RE.exec(formula.slice(i))
        : null;
    if (!m) {
      out += ch;
      i += 1;
      continue;
    }
    i += m[0].length;
    const sheetText = m[1];
    const refSheet = sheetText ? unquote(sheetText) : ownerSheetName;
    if (!sameSheet(refSheet, targetSheetName)) {
      out += m[0];
      continue;
    }
    const c1 = colLettersToIndex(m[3]);
    const r1 = Number(m[5]) - 1;
    const c2 = m[7] ? colLettersToIndex(m[7]) : c1;
    const r2 = m[9] ? Number(m[9]) - 1 : r1;
    const span = rowOp
      ? remapSpan(Math.min(r1, r2), Math.max(r1, r2), change)
      : remapSpan(Math.min(c1, c2), Math.max(c1, c2), change);
    if (!span) {
      out += FormulaErrorCode.REF;
      continue;
    }
    const [nr1, nr2] = rowOp ? span : [r1, r2];
    const [nc1, nc2] = rowOp ? [c1, c2] : span;
    const prefix = sheetText ? `${sheetText}!` : "";
    const start = formatCellAddress(nr1, nc1, m[2] === "$", m[4] === "$");
    const end = m[7]
      ? `:${formatCellAddress(nr2, nc2, m[6] === "$", m[8] === "$")}`
      : "";
    out += `${prefix}${start}${end}`;
  }
  return out;
}
