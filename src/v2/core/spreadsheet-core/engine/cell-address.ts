import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type {
  CellCoord,
  SelectionRange,
} from "../domain/types/spreadsheet.types";

const CELL_ADDR_RE = /^(\$?)([A-Z]+)(\$?)(\d+)$/;
const QUALIFIED_REF_RE =
  /^(?:(?:'([^']+)'|([A-Za-z0-9_.\u00C0-\u1EF9-]+))!)?(\$?[A-Z]+\$?\d+)(?::(\$?[A-Z]+\$?\d+))?$/;

export function colIndexToLetters(index: number): string {
  let n = index + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

export function colLettersToIndex(letters: string): number {
  const upper = letters.toUpperCase();
  let col = 0;
  for (let i = 0; i < upper.length; i += 1) {
    col = col * 26 + (upper.charCodeAt(i) - 64);
  }
  return col - 1;
}

export interface ParsedCellAddress extends CellCoord {
  absCol: boolean;
  absRow: boolean;
}

export function parseCellAddress(addr: string): ParsedCellAddress | null {
  const match = CELL_ADDR_RE.exec(addr.trim().toUpperCase());
  if (!match) return null;
  const col = colLettersToIndex(match[2]);
  const row = Number(match[4]) - 1;
  if (row < 0 || col < 0) return null;
  return {
    row,
    col,
    absCol: match[1] === "$",
    absRow: match[3] === "$",
  };
}

export function formatCellAddress(
  row: number,
  col: number,
  absCol = false,
  absRow = false,
): string {
  return `${absCol ? "$" : ""}${colIndexToLetters(col)}${absRow ? "$" : ""}${row + 1}`;
}

export interface ParsedRangeRef {
  sheetName?: string;
  start: ParsedCellAddress;
  end: ParsedCellAddress;
  isRange: boolean;
}

export function parseRangeRef(ref: string): ParsedRangeRef | null {
  const match = QUALIFIED_REF_RE.exec(ref.trim());
  if (!match) return null;
  const sheetName = (match[1] ?? match[2])?.trim();
  const start = parseCellAddress(match[3]);
  if (!start) return null;
  const end = match[4] ? parseCellAddress(match[4]) : start;
  if (!end) return null;
  return {
    sheetName: sheetName || undefined,
    start,
    end,
    isRange: Boolean(match[4]),
  };
}

export function expandRangeCoords(
  start: CellCoord,
  end: CellCoord,
): CellCoord[] {
  const rMin = Math.min(start.row, end.row);
  const rMax = Math.max(start.row, end.row);
  const cMin = Math.min(start.col, end.col);
  const cMax = Math.max(start.col, end.col);
  const coords: CellCoord[] = [];
  for (let r = rMin; r <= rMax; r += 1) {
    for (let c = cMin; c <= cMax; c += 1) {
      coords.push({ row: r, col: c });
    }
  }
  return coords;
}

export function normalizeSelectionRange(range: SelectionRange): {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
} {
  return {
    minRow: Math.min(range.start.row, range.end.row),
    maxRow: Math.max(range.start.row, range.end.row),
    minCol: Math.min(range.start.col, range.end.col),
    maxCol: Math.max(range.start.col, range.end.col),
  };
}

export function formatSelectionRef(range: SelectionRange): string {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const start = formatCellAddress(minRow, minCol);
  if (minRow === maxRow && minCol === maxCol) return start;
  return `${start}:${formatCellAddress(maxRow, maxCol)}`;
}

/**
 * Dịch tham chiếu ô tương đối trong công thức khi copy/paste sang vị trí mới.
 * Giữ nguyên tọa độ có dấu `$` (vd `$A$1`, `$A1`, `A$1`).
 */
export function shiftFormulaReferences(
  formula: string,
  deltaRow: number,
  deltaCol: number,
): string {
  if (!formula.startsWith("=") || (deltaRow === 0 && deltaCol === 0)) {
    return formula;
  }

  let inQuotes = false;
  let out = "";
  let i = 0;

  while (i < formula.length) {
    const ch = formula[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      out += ch;
      i += 1;
      continue;
    }
    if (inQuotes) {
      out += ch;
      i += 1;
      continue;
    }

    const rest = formula.slice(i);
    const refMatch = /^(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_(])/.exec(rest);
    if (refMatch && (i === 0 || !/[A-Za-z0-9_]/.test(formula[i - 1]))) {
      const absCol = refMatch[1] === "$";
      const colIdx = colLettersToIndex(refMatch[2]);
      const absRow = refMatch[3] === "$";
      const rowIdx = Number(refMatch[4]) - 1;

      const nextCol = absCol ? colIdx : colIdx + deltaCol;
      const nextRow = absRow ? rowIdx : rowIdx + deltaRow;
      if (nextCol < 0 || nextRow < 0) {
        out += FormulaErrorCode.REF;
      } else {
        out += formatCellAddress(nextRow, nextCol, absCol, absRow);
      }
      i += refMatch[0].length;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}
