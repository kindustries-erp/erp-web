import * as React from "react";
import {
  canInsertFormulaRef,
  expandSelectionToMerges,
  formatCellAddress,
  insertOrReplaceRefAtCaret,
  rangeRefText,
  type CellCoord,
  type RefSpan,
  type SelectionRange,
  type SpreadsheetEditingSource,
  type SpreadsheetSheet,
} from "../../../model";

export interface UseSpreadsheetGridPointerParams {
  /** Dùng `merges`: vùng chọn luôn phủ trọn ô gộp. */
  sheet: SpreadsheetSheet;
  selection: SelectionRange;
  editingAddr: string | null;
  /** Nơi đang sửa: ô trên lưới, thanh `fx`, hoặc `null` khi không sửa. */
  editingSource: SpreadsheetEditingSource | null;
  editingValue: string;
  caretPos?: number;
  onSelect: (range: SelectionRange) => void;
  onCommitEdit: (addr: string, value: string) => void;
  onChangeEditingValue: (val: string) => void;
  onCaretChange?: (pos: number) => void;
}

interface InsertedRef {
  span: RefSpan;
  text: string;
}

function readDomCaret(): number | null {
  const el = document.activeElement as HTMLInputElement | null;
  if (!el || typeof el.selectionStart !== "number") return null;
  const isEditor =
    el.matches('[data-cell-editor="true"]') ||
    Boolean(el.closest("[data-formula-bar]"));
  return isEditor ? el.selectionStart : null;
}

/**
 * Chuột trên lưới: chọn ô/vùng, và khi đang gõ công thức thì chèn tham chiếu
 * (click = `A1`, kéo = `A1:B5`) tại caret thay vì đổi vùng chọn.
 */
export function useSpreadsheetGridPointer(
  params: UseSpreadsheetGridPointerParams,
) {
  const {
    sheet,
    selection,
    editingAddr,
    editingSource,
    editingValue,
    caretPos,
    onSelect,
    onCommitEdit,
    onChangeEditingValue,
    onCaretChange,
  } = params;

  const merges = sheet.merges;
  const select = React.useCallback(
    (range: SelectionRange) => onSelect(expandSelectionToMerges(merges, range)),
    [merges, onSelect],
  );

  const isDraggingRef = React.useRef(false);
  const anchorRef = React.useRef<CellCoord>(selection.start);
  const formulaAnchorRef = React.useRef<CellCoord | null>(null);
  const insertedRef = React.useRef<InsertedRef | null>(null);

  const isFormulaMode = editingSource !== null && editingValue.startsWith("=");

  // Phiên sửa mới (đổi ô hoặc đổi nơi sửa) thì bỏ tham chiếu đã chèn ở phiên trước.
  React.useEffect(() => {
    insertedRef.current = null;
    formulaAnchorRef.current = null;
  }, [editingAddr, editingSource]);

  React.useEffect(() => {
    const onUp = () => {
      isDraggingRef.current = false;
      formulaAnchorRef.current = null;
    };
    window.addEventListener("mouseup", onUp);
    return () => window.removeEventListener("mouseup", onUp);
  }, []);

  /** Span chỉ còn hiệu lực khi đoạn chuỗi tại span vẫn đúng là tham chiếu đã chèn. */
  const validSpan = React.useCallback((value: string): RefSpan | null => {
    const cur = insertedRef.current;
    if (!cur) return null;
    return value.slice(cur.span.start, cur.span.end) === cur.text
      ? cur.span
      : null;
  }, []);

  const insertRef = React.useCallback(
    (refText: string, caret: number, span: RefSpan | null) => {
      const res = insertOrReplaceRefAtCaret(editingValue, caret, refText, span);
      insertedRef.current = { span: res.span, text: refText };
      onChangeEditingValue(res.nextValue);
      onCaretChange?.(res.nextCaret);
    },
    [editingValue, onCaretChange, onChangeEditingValue],
  );

  const handleCellMouseDown = React.useCallback(
    (
      row: number,
      col: number,
      shiftKey: boolean,
      mouseEvent?: React.MouseEvent,
    ) => {
      const addr = formatCellAddress(row, col);
      if (isFormulaMode) {
        const span = validSpan(editingValue);
        const caret = readDomCaret() ?? caretPos ?? editingValue.length;
        if (canInsertFormulaRef(editingValue, caret, span)) {
          // Giữ focus ở ô đang sửa hoặc thanh fx, không commit công thức dở.
          mouseEvent?.preventDefault();
          formulaAnchorRef.current = { row, col };
          isDraggingRef.current = true;
          insertRef(addr, caret, span);
          return;
        }
      }
      if (editingAddr && editingAddr !== addr)
        onCommitEdit(editingAddr, editingValue);
      if (shiftKey) {
        select({ start: selection.start, end: { row, col } });
        return;
      }
      anchorRef.current = { row, col };
      isDraggingRef.current = true;
      select({ start: { row, col }, end: { row, col } });
    },
    [
      caretPos,
      editingAddr,
      editingValue,
      insertRef,
      isFormulaMode,
      onCommitEdit,
      select,
      selection.start,
      validSpan,
    ],
  );

  const handleCellMouseEnter = React.useCallback(
    (row: number, col: number) => {
      if (!isDraggingRef.current) return;
      const anchor = formulaAnchorRef.current;
      if (anchor) {
        const span = validSpan(editingValue);
        if (!span) return;
        insertRef(rangeRefText(anchor, { row, col }), span.end, span);
        return;
      }
      select({ start: anchorRef.current, end: { row, col } });
    },
    [editingValue, insertRef, select, validSpan],
  );

  return { isFormulaMode, handleCellMouseDown, handleCellMouseEnter };
}
