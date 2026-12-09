import * as React from "react";
import {
  canInsertFormulaRef,
  insertOrReplaceRefAtCaret,
  rangeRefText,
  type CellCoord,
  type RefSpan,
  type SpreadsheetSheet,
} from "../model";
import { findJumpTarget } from "./spreadsheetShortcuts.helper";

export const FORMULA_ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Kích thước sheet để kẹp tọa độ; có `cells` thì Ctrl+mũi tên nhảy tới mép vùng dữ liệu. */
export interface FormulaPointBounds {
  rowCount: number;
  colCount: number;
  cells?: SpreadsheetSheet["cells"];
}

export interface UseFormulaPointKeysParams {
  value: string;
  caretPos: number;
  /** Ô đang sửa: mốc của lần trỏ đầu tiên. Không truyền thì tắt trỏ bằng phím. */
  origin?: CellCoord;
  bounds?: FormulaPointBounds;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChangeValue: (val: string) => void;
  onCaretChange?: (pos: number) => void;
}

interface PointState {
  anchor: CellCoord;
  cursor: CellCoord;
  span: RefSpan;
  text: string;
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(max - 1, n));

/**
 * Point mode bằng phím: mũi tên chọn ô và chèn (hoặc thay) tham chiếu tại con trỏ,
 * Shift+mũi tên mở rộng thành vùng. Gõ ký tự khác làm span lệch nên lần sau chèn mới.
 */
export function useFormulaPointKeys(params: UseFormulaPointKeysParams) {
  const { value, caretPos, origin, bounds, inputRef } = params;
  const { onChangeValue, onCaretChange } = params;
  const pointRef = React.useRef<PointState | null>(null);

  /** Span chỉ còn hiệu lực khi chuỗi tại span vẫn đúng là tham chiếu vừa trỏ. */
  const validPoint = (): PointState | null => {
    const cur = pointRef.current;
    return cur && value.slice(cur.span.start, cur.span.end) === cur.text
      ? cur
      : null;
  };

  /** Xử lý mũi tên nếu đang ở chỗ trỏ được; trả true khi đã xử lý. */
  const handlePointArrow = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ): boolean => {
    const delta = FORMULA_ARROWS[e.key];
    if (!delta || !origin || !bounds || e.altKey) return false;
    const caret = e.currentTarget.selectionStart ?? caretPos;
    // Chỉ đi tiếp từ ô vừa trỏ khi con trỏ còn đứng ngay sau tham chiếu đó;
    // gõ thêm (vd dấu phẩy) thì lần trỏ sau bắt đầu lại từ ô đang sửa, như Excel.
    const last = validPoint();
    const prev = last && last.span.end === caret ? last : null;
    if (!canInsertFormulaRef(value, caret, prev?.span)) return false;
    e.preventDefault();

    const base = prev?.cursor ?? origin;
    const step = {
      row: clamp(base.row + delta[0], bounds.rowCount),
      col: clamp(base.col + delta[1], bounds.colCount),
    };
    // Ctrl (Cmd) + mũi tên: nhảy tới mép vùng dữ liệu như trên lưới. Lần trỏ đầu
    // nhảy tính từ ô kề ô đang sửa (vùng dữ liệu sát ô đang sửa).
    const grid = { ...bounds, cells: bounds.cells ?? {} };
    const cursor =
      e.ctrlKey || e.metaKey
        ? prev
          ? findJumpTarget(grid, prev.cursor, delta[0], delta[1])
          : findJumpTarget(grid, step, delta[0], delta[1])
        : step;
    // Shift: giữ mốc của lần trỏ trước; lần đầu thì mốc là ô kề ô đang sửa
    // (gõ =SUM( ở A11 rồi Ctrl+Shift+↑ ra A1:A10).
    const anchor = e.shiftKey ? (prev?.anchor ?? step) : cursor;
    const text = rangeRefText(anchor, cursor);
    const res = insertOrReplaceRefAtCaret(value, caret, text, prev?.span);
    pointRef.current = { anchor, cursor, span: res.span, text };
    onChangeValue(res.nextValue);
    onCaretChange?.(res.nextCaret);
    const el = inputRef?.current;
    if (el) {
      requestAnimationFrame(() =>
        el.setSelectionRange(res.nextCaret, res.nextCaret),
      );
    }
    return true;
  };

  return { handlePointArrow };
}
