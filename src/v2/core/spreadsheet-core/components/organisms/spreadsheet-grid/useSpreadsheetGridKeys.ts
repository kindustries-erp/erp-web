import * as React from "react";
import {
  expandSelectionToMerges,
  formatCellAddress,
  hiddenSet,
  mergeEdge,
  stepVisible,
  type SpreadsheetCellFormat,
  type CellCoord,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../../../model";
import { findJumpTarget } from "../../../hooks/spreadsheetShortcuts.helper";
import {
  PASSTHROUGH_SHORTCUTS,
  resolveSpreadsheetShortcut,
} from "./spreadsheetKeymap.helper";
import { buildSpreadsheetShortcutActions } from "./spreadsheetShortcutActions";

export interface UseSpreadsheetGridKeysParams {
  sheet: SpreadsheetSheet;
  selection: SelectionRange;
  editingAddr: string | null;
  onSelect: (range: SelectionRange) => void;
  onStartEdit: (addr: string, initialValue?: string) => void;
  onClearRange: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onFillDown?: () => void;
  onFillRight?: () => void;
  onAutoSum?: () => void;
  onInsertToday?: () => void;
  onToggleBold?: () => void;
  onToggleItalic?: () => void;
  onToggleUnderline?: () => void;
  onToggleFilter?: () => void;
  /** Ctrl+F (false) / Ctrl+H (true): mở khung tìm, có hoặc không có ô thay thế. */
  onOpenFind?: (withReplace: boolean) => void;
  onToggleStrike?: () => void;
  /** Ctrl+Shift+1/3/4/5: số, ngày, tiền VND, phần trăm. */
  onApplyFormat?: (format: SpreadsheetCellFormat) => void;
  /** Dòng đang hiện (lọc + ẩn tay); null = hiện tất cả. Mũi tên bỏ qua dòng không hiện. */
  visibleRows?: Set<number> | null;
  /** Ctrl+9 / Ctrl+Shift+9 / Ctrl+0 / Ctrl+Shift+0. */
  onHideRows?: () => void;
  onUnhideRows?: () => void;
  onHideCols?: () => void;
  onUnhideCols?: () => void;
  /** Ctrl+-: xóa các cột (khi chọn cả cột) hoặc xóa các dòng đang chọn. */
  onDeleteRows?: () => void;
  onDeleteCols?: () => void;
  /** Ctrl+Shift++: chèn thêm cột (khi chọn cả cột) hoặc chèn thêm dòng. */
  onInsertRows?: () => void;
  onInsertCols?: () => void;
  /** Shift+F2: thêm/sửa ghi chú ô đang chọn. */
  onEditNote?: () => void;
  /** Alt+↑/↓, Ctrl+Shift+PageUp / PageDown: sang sheet trước, sheet sau. */
  onStepSheet?: (step: 1 | -1) => void;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const single = (c: CellCoord): SelectionRange => ({ start: c, end: c });

/**
 * Phím trên lưới khi KHÔNG sửa ô (theo Excel): mũi tên, Enter/Shift+Enter xuống/lên,
 * Tab/Shift+Tab phải/trái, F2 mở sửa, gõ ký tự mở sửa. Phím tắt Ctrl/Alt/Shift
 * resolve qua `spreadsheetKeymap.helper`; mọi phím xử lý đều preventDefault, trừ phím clipboard
 * (Ctrl+C/X, Ctrl+Shift+V) để trình duyệt phát sự kiện `copy`/`cut`/`paste`.
 */
export function useSpreadsheetGridKeys(params: UseSpreadsheetGridKeysParams) {
  const { sheet, selection, editingAddr, onSelect, onStartEdit, onClearRange } =
    params;

  const { visibleRows } = params;
  const moveSelection = React.useCallback(
    (dRow: number, dCol: number, extend: boolean, jump: boolean) => {
      const from = extend ? selection.end : selection.start;
      // Đang ở ô gộp: bước ra từ mép khối theo hướng di chuyển.
      const origin = mergeEdge(sheet.merges, from, dRow, dCol);
      const hidCols = hiddenSet(sheet, "col");
      const rowHidden = (r: number) =>
        Boolean(visibleRows && !visibleRows.has(r));
      const colHidden = (c: number) => hidCols.has(c);
      const jumped = jump ? findJumpTarget(sheet, origin, dRow, dCol) : null;
      const next = {
        row: jumped
          ? stepVisible(jumped.row, 0, sheet.rowCount, rowHidden)
          : dRow
            ? stepVisible(origin.row, dRow, sheet.rowCount, rowHidden)
            : origin.row,
        col: jumped
          ? stepVisible(jumped.col, 0, sheet.colCount, colHidden)
          : dCol
            ? stepVisible(origin.col, dCol, sheet.colCount, colHidden)
            : origin.col,
      };
      onSelect(
        expandSelectionToMerges(
          sheet.merges,
          extend ? { start: selection.start, end: next } : single(next),
        ),
      );
    },
    [onSelect, selection.end, selection.start, sheet, visibleRows],
  );

  const active = selection.start;
  const shortcuts = buildSpreadsheetShortcutActions(params);

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (editingAddr) return;
    const meta = e.ctrlKey || e.metaKey;
    const consume = (fn: () => void) => {
      e.preventDefault();
      fn();
    };

    const shortcut = resolveSpreadsheetShortcut(e);
    // Ctrl+C / Ctrl+X / Ctrl+Shift+V: để trình duyệt phát copy/cut/paste.
    if (shortcut && PASSTHROUGH_SHORTCUTS.has(shortcut)) return;
    const action = shortcut ? shortcuts[shortcut] : undefined;
    if (shortcut) {
      e.preventDefault();
      return action?.();
    }

    if (ARROWS[e.key])
      return consume(() =>
        moveSelection(ARROWS[e.key][0], ARROWS[e.key][1], e.shiftKey, meta),
      );
    if (e.key === "Enter")
      return consume(() => moveSelection(e.shiftKey ? -1 : 1, 0, false, false));
    if (e.key === "Tab")
      return consume(() => moveSelection(0, e.shiftKey ? -1 : 1, false, false));
    if (e.key === "Home") {
      const target = { row: active.row, col: 0 };
      return consume(() =>
        onSelect(e.shiftKey ? { start: active, end: target } : single(target)),
      );
    }
    if (e.key === "F2")
      return consume(() =>
        onStartEdit(formatCellAddress(active.row, active.col)),
      );
    if (e.key === "Delete" || e.key === "Backspace")
      return consume(onClearRange);
    if (!meta && !e.altKey && e.key.length === 1) {
      return consume(() =>
        onStartEdit(formatCellAddress(active.row, active.col), e.key),
      );
    }
  };

  return { handleGridKeyDown };
}
