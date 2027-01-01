import {
  normalizeSelectionRange,
  SpreadsheetCellFormat,
  SpreadsheetShortcut,
  type CellCoord,
  type SelectionRange,
} from "../../../model";
import {
  findLastUsedCoord,
  findSelectAllRange,
} from "../../../hooks/spreadsheetShortcuts.helper";
import type { UseSpreadsheetGridKeysParams } from "./useSpreadsheetGridKeys";

const single = (c: CellCoord): SelectionRange => ({ start: c, end: c });

const FORMAT_SHORTCUTS: [SpreadsheetShortcut, SpreadsheetCellFormat][] = [
  [SpreadsheetShortcut.FORMAT_NUMBER, SpreadsheetCellFormat.NUMBER],
  [SpreadsheetShortcut.FORMAT_DATE, SpreadsheetCellFormat.DATE],
  [SpreadsheetShortcut.FORMAT_CURRENCY, SpreadsheetCellFormat.CURRENCY_VND],
  [SpreadsheetShortcut.FORMAT_PERCENT, SpreadsheetCellFormat.PERCENT],
];

/** Gắn mỗi phím tắt với callback của lưới; phím tắt không có callback thì bỏ qua. */
export function buildSpreadsheetShortcutActions(
  params: UseSpreadsheetGridKeysParams,
): Partial<Record<SpreadsheetShortcut, () => void>> {
  const {
    sheet,
    selection,
    onSelect,
    onSave,
    onUndo,
    onRedo,
    onFillDown,
    onFillRight,
    onToggleBold,
    onToggleItalic,
    onToggleUnderline,
    onToggleStrike,
    onAutoSum,
    onToggleFilter,
    onInsertToday,
    onOpenFind,
    onApplyFormat,
    onHideRows,
    onUnhideRows,
    onHideCols,
    onUnhideCols,
    onDeleteRows,
    onDeleteCols,
    onInsertRows,
    onInsertCols,
    onEditNote,
    onStepSheet,
  } = params;
  const active = selection.start;
  const shortcuts: Partial<Record<SpreadsheetShortcut, () => void>> = {
    [SpreadsheetShortcut.SAVE]: onSave,
    [SpreadsheetShortcut.UNDO]: onUndo,
    [SpreadsheetShortcut.REDO]: onRedo,
    [SpreadsheetShortcut.FILL_DOWN]: onFillDown,
    [SpreadsheetShortcut.FILL_RIGHT]: onFillRight,
    [SpreadsheetShortcut.BOLD]: onToggleBold,
    [SpreadsheetShortcut.ITALIC]: onToggleItalic,
    [SpreadsheetShortcut.UNDERLINE]: onToggleUnderline,
    [SpreadsheetShortcut.STRIKE]: onToggleStrike,
    [SpreadsheetShortcut.AUTO_SUM]: onAutoSum,
    [SpreadsheetShortcut.TOGGLE_FILTER]: onToggleFilter,
    [SpreadsheetShortcut.INSERT_TODAY]: onInsertToday,
    [SpreadsheetShortcut.HIDE_ROWS]: onHideRows,
    [SpreadsheetShortcut.UNHIDE_ROWS]: onUnhideRows,
    [SpreadsheetShortcut.HIDE_COLS]: onHideCols,
    [SpreadsheetShortcut.UNHIDE_COLS]: onUnhideCols,
    [SpreadsheetShortcut.DELETE_SELECTION]: () => {
      const norm = normalizeSelectionRange(selection);
      const isWholeCol =
        norm.minRow === 0 && norm.maxRow === sheet.rowCount - 1;
      if (isWholeCol) onDeleteCols?.();
      else onDeleteRows?.();
    },
    [SpreadsheetShortcut.INSERT_SELECTION]: () => {
      const norm = normalizeSelectionRange(selection);
      const isWholeCol =
        norm.minRow === 0 && norm.maxRow === sheet.rowCount - 1;
      if (isWholeCol) onInsertCols?.();
      else onInsertRows?.();
    },
    [SpreadsheetShortcut.EDIT_NOTE]: onEditNote,
    [SpreadsheetShortcut.PREV_SHEET]: () => onStepSheet?.(-1),
    [SpreadsheetShortcut.NEXT_SHEET]: () => onStepSheet?.(1),
    [SpreadsheetShortcut.FIND]: onOpenFind && (() => onOpenFind(false)),
    [SpreadsheetShortcut.REPLACE]: onOpenFind && (() => onOpenFind(true)),
    [SpreadsheetShortcut.SELECT_ALL]: () =>
      onSelect(findSelectAllRange(sheet, selection)),
    [SpreadsheetShortcut.GO_FIRST]: () => onSelect(single({ row: 0, col: 0 })),
    [SpreadsheetShortcut.GO_LAST]: () =>
      onSelect(single(findLastUsedCoord(sheet))),
    [SpreadsheetShortcut.SELECT_COLUMN]: () =>
      onSelect({
        start: { row: 0, col: active.col },
        end: { row: sheet.rowCount - 1, col: active.col },
      }),
    [SpreadsheetShortcut.SELECT_ROW]: () =>
      onSelect({
        start: { row: active.row, col: 0 },
        end: { row: active.row, col: sheet.colCount - 1 },
      }),
  };
  if (onApplyFormat) {
    for (const [shortcut, format] of FORMAT_SHORTCUTS) {
      shortcuts[shortcut] = () => onApplyFormat(format);
    }
  }
  return shortcuts;
}
