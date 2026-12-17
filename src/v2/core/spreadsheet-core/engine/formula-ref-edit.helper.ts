import type {
  CellCoord,
  SelectionRange,
} from "../domain/types/spreadsheet.types";
import {
  formatCellAddress,
  parseCellAddress,
  parseRangeRef,
} from "./cell-address";
import { extractAstRefs, parseFormulaAst } from "./formula-parser";

export interface RefSpan {
  start: number;
  end: number;
}

const HIGHLIGHT_COLORS = ["#f97316", "#10b981", "#8b5cf6", "#ec4899"];

/** Chuỗi tham chiếu của vùng giữa hai ô: `B2` hoặc `B2:C5` (luôn trái-trên → phải-dưới). */
export function rangeRefText(a: CellCoord, b: CellCoord): string {
  const rMin = Math.min(a.row, b.row);
  const rMax = Math.max(a.row, b.row);
  const cMin = Math.min(a.col, b.col);
  const cMax = Math.max(a.col, b.col);
  const start = formatCellAddress(rMin, cMin);
  return rMin === rMax && cMin === cMax
    ? start
    : `${start}:${formatCellAddress(rMax, cMax)}`;
}

export function canInsertFormulaRef(
  value: string,
  caretPos: number = value.length,
  lastSpan?: RefSpan | null,
): boolean {
  if (!value.startsWith("=")) return false;
  if (lastSpan && caretPos === lastSpan.end) return true;
  const before = value.slice(0, caretPos).replace(/\s+$/, "");
  if (before.length === 0) return false;
  const lastChar = before.slice(-1);
  return /[=(,+\-*/^<>&;]/.test(lastChar);
}

export function insertOrReplaceRefAtCaret(
  value: string,
  caretPos: number,
  refText: string,
  lastSpan?: RefSpan | null,
): { nextValue: string; nextCaret: number; span: RefSpan } {
  if (
    lastSpan &&
    lastSpan.start >= 0 &&
    lastSpan.end <= value.length &&
    caretPos === lastSpan.end
  ) {
    const nextValue =
      value.slice(0, lastSpan.start) + refText + value.slice(lastSpan.end);
    const nextCaret = lastSpan.start + refText.length;
    return {
      nextValue,
      nextCaret,
      span: { start: lastSpan.start, end: nextCaret },
    };
  }

  const pos = Math.max(0, Math.min(caretPos, value.length));
  const nextValue = value.slice(0, pos) + refText + value.slice(pos);
  const nextCaret = pos + refText.length;
  return {
    nextValue,
    nextCaret,
    span: { start: pos, end: nextCaret },
  };
}

/**
 * Thay tiền tố tên hàm đang gõ ngay trước caret bằng `FN(`.
 * Không có tiền tố thì chèn `FN(` tại caret.
 */
export function applyFunctionAutocomplete(
  value: string,
  caretPos: number,
  fnName: string,
): { nextValue: string; nextCaret: number } {
  const safeCaret = Math.max(0, Math.min(caretPos, value.length));
  const before = value.slice(0, safeCaret);
  const match = /([A-Za-z]+)$/.exec(before);
  const start = match ? safeCaret - match[1].length : safeCaret;
  const inserted = `${fnName}(`;
  return {
    nextValue: value.slice(0, start) + inserted + value.slice(safeCaret),
    nextCaret: start + inserted.length,
  };
}

/**
 * Tự đóng ngoặc như Excel khi commit: thêm `)` cho mọi `(` chưa đóng.
 * Bỏ qua ngoặc trong chuỗi `"..."` (kể cả `""` escape); không đụng giá trị không phải công thức.
 */
export function closeOpenParens(raw: string): string {
  if (!raw.startsWith("=")) return raw;
  let open = 0;
  let inString = false;
  for (let i = 1; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '"') {
      if (inString && raw[i + 1] === '"') i += 1;
      else inString = !inString;
    } else if (!inString && ch === "(") {
      open += 1;
    } else if (!inString && ch === ")" && open > 0) {
      open -= 1;
    }
  }
  if (inString || open === 0) return raw;
  return raw + ")".repeat(open);
}

export function cycleAbsoluteRefAtCaret(
  value: string,
  caretPos: number,
): { nextValue: string; nextCaret: number } | null {
  if (!value.startsWith("=")) return null;
  const refRe = /\$?[A-Z]{1,3}\$?\d+/gi;
  let match: RegExpExecArray | null;

  while ((match = refRe.exec(value)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (caretPos >= start && caretPos <= end) {
      const parsed = parseCellAddress(match[0]);
      if (!parsed) return null;

      let nextAbsCol: boolean;
      let nextAbsRow: boolean;
      if (!parsed.absCol && !parsed.absRow) {
        nextAbsCol = true;
        nextAbsRow = true;
      } else if (parsed.absCol && parsed.absRow) {
        nextAbsCol = false;
        nextAbsRow = true;
      } else if (!parsed.absCol && parsed.absRow) {
        nextAbsCol = true;
        nextAbsRow = false;
      } else {
        nextAbsCol = false;
        nextAbsRow = false;
      }

      const replacement = formatCellAddress(
        parsed.row,
        parsed.col,
        nextAbsCol,
        nextAbsRow,
      );
      const nextValue = value.slice(0, start) + replacement + value.slice(end);
      return {
        nextValue,
        nextCaret: start + replacement.length,
      };
    }
  }
  return null;
}

export interface FormulaHighlightRange {
  range: SelectionRange;
  color: string;
}

export function extractFormulaHighlightRanges(
  formula: string,
  activeSheetName: string,
): FormulaHighlightRange[] {
  if (!formula.startsWith("=")) return [];
  try {
    const ast = parseFormulaAst(formula);
    const refs = Array.from(extractAstRefs(ast));
    const highlights: FormulaHighlightRange[] = [];

    refs.forEach((refStr, idx) => {
      const parsed = parseRangeRef(refStr);
      if (!parsed) return;
      if (
        parsed.sheetName &&
        parsed.sheetName.toLowerCase() !== activeSheetName.toLowerCase()
      ) {
        return;
      }
      highlights.push({
        range: {
          start: { row: parsed.start.row, col: parsed.start.col },
          end: { row: parsed.end.row, col: parsed.end.col },
        },
        color: HIGHLIGHT_COLORS[idx % HIGHLIGHT_COLORS.length],
      });
    });

    return highlights;
  } catch {
    // Partial formula while typing: fallback regex scan
    const matches =
      formula.match(/\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?/gi) ?? [];
    const highlights: FormulaHighlightRange[] = [];
    matches.forEach((refStr, idx) => {
      const parsed = parseRangeRef(refStr);
      if (!parsed) return;
      highlights.push({
        range: {
          start: { row: parsed.start.row, col: parsed.start.col },
          end: { row: parsed.end.row, col: parsed.end.col },
        },
        color: HIGHLIGHT_COLORS[idx % HIGHLIGHT_COLORS.length],
      });
    });
    return highlights;
  }
}
