import * as React from "react";
import {
  normalizeSelectionRange,
  SpreadsheetContextAction as Action,
  SpreadsheetContextTarget as Target,
  type CellCoord,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../../../model";
import type { SpreadsheetPivotOps } from "../../../hooks/useSpreadsheetPivotOps";
import type { SpreadsheetEditOps } from "../../../hooks/useSpreadsheetEditOps";

export interface SpreadsheetContextMenuSource {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  sortColumn: (col: number, dir: "asc" | "desc") => void;
  clearFormat: () => void;
  edit: SpreadsheetEditOps;
  clipboard: {
    copySelection: () => Promise<unknown>;
    cutSelection: () => Promise<void>;
    pasteTsvText: (text: string, options?: { valuesOnly?: boolean }) => void;
  };
  /** Không truyền thì mục Tạo Pivot bị tắt. */
  pivot?: Pick<SpreadsheetPivotOps, "create" | "drill">;
  /** Trình duyệt chặn đọc clipboard: nhắc người dùng dùng Ctrl+V. */
  onPasteBlocked?: () => void;
}

/** Đọc clipboard hệ thống; null nếu trình duyệt không cho (thiếu quyền, không HTTPS). */
export async function readSystemClipboard(): Promise<string | null> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
    return null;
  }
  try {
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
}

export interface SpreadsheetContextMenuState {
  position: { x: number; y: number } | null;
  target: Target;
}

/** Vùng chọn khi bấm chuột phải: giữ vùng đang chọn nếu chứa chỗ bấm, như Excel. */
export function contextSelection(
  sheet: SpreadsheetSheet,
  current: SelectionRange,
  target: Target,
  at: CellCoord,
): SelectionRange | null {
  const n = normalizeSelectionRange(current);
  const lastRow = sheet.rowCount - 1;
  const lastCol = sheet.colCount - 1;
  if (target === Target.ROW_HEADER) {
    const inside = at.row >= n.minRow && at.row <= n.maxRow;
    const fullRows = n.minCol === 0 && n.maxCol === lastCol;
    return inside && fullRows
      ? null
      : { start: { row: at.row, col: 0 }, end: { row: at.row, col: lastCol } };
  }
  if (target === Target.COL_HEADER) {
    const inside = at.col >= n.minCol && at.col <= n.maxCol;
    const fullCols = n.minRow === 0 && n.maxRow === lastRow;
    return inside && fullCols
      ? null
      : { start: { row: 0, col: at.col }, end: { row: lastRow, col: at.col } };
  }
  const inside =
    at.row >= n.minRow &&
    at.row <= n.maxRow &&
    at.col >= n.minCol &&
    at.col <= n.maxCol;
  return inside ? null : { start: at, end: at };
}

/** Trạng thái + hành động của menu chuột phải trên lưới. */
export function useSpreadsheetContextMenu(
  source: SpreadsheetContextMenuSource,
) {
  const [state, setState] = React.useState<SpreadsheetContextMenuState>({
    position: null,
    target: Target.CELL,
  });
  const { activeSheet, selection, setSelection, edit, clipboard } = source;

  const open = (
    position: { x: number; y: number },
    target: Target,
    at: CellCoord,
  ) => {
    const next = contextSelection(activeSheet, selection, target, at);
    if (next) setSelection(next);
    setState({ position, target });
  };
  const close = React.useCallback(
    () => setState((s) => ({ ...s, position: null })),
    [],
  );

  const paste = (valuesOnly: boolean) => () =>
    void readSystemClipboard().then((text) => {
      if (text === null) source.onPasteBlocked?.();
      else if (text) clipboard.pasteTsvText(text, { valuesOnly });
    });
  const active = selection.start;
  const filterRow = activeSheet.filterRow ?? 0;

  const actions: Record<Action, () => void> = {
    [Action.CUT]: () => void clipboard.cutSelection(),
    [Action.COPY]: () => void clipboard.copySelection(),
    [Action.PASTE]: paste(false),
    [Action.PASTE_VALUES]: paste(true),
    [Action.INSERT_ROW_ABOVE]: () => void edit.structure.insertRowsAbove(),
    [Action.INSERT_ROW_BELOW]: () => void edit.structure.insertRowsBelow(),
    [Action.INSERT_COL_LEFT]: () => void edit.structure.insertColsLeft(),
    [Action.INSERT_COL_RIGHT]: () => void edit.structure.insertColsRight(),
    [Action.DELETE_ROWS]: () => void edit.structure.deleteRows(),
    [Action.DELETE_COLS]: () => void edit.structure.deleteCols(),
    [Action.CLEAR_CONTENTS]: edit.clearContents,
    [Action.CLEAR_FORMAT]: source.clearFormat,
    [Action.SORT_ASC]: () => source.sortColumn(active.col, "asc"),
    [Action.SORT_DESC]: () => source.sortColumn(active.col, "desc"),
    [Action.FILTER_BY_VALUE]: () => edit.filterByCellValue(active),
    [Action.HIDE_ROWS]: edit.visibility.hideRows,
    [Action.UNHIDE_ROWS]: edit.visibility.unhideRows,
    [Action.HIDE_COLS]: edit.visibility.hideCols,
    [Action.UNHIDE_COLS]: edit.visibility.unhideCols,
    [Action.MERGE_CELLS]: edit.merge.mergeCells,
    [Action.UNMERGE_CELLS]: edit.merge.unmergeCells,
    [Action.EDIT_NOTE]: edit.note.openEditor,
    [Action.DELETE_NOTE]: edit.note.deleteNote,
    [Action.CREATE_PIVOT]: () => source.pivot?.create(),
    [Action.PIVOT_DRILL]: () => source.pivot?.drill(active.row, active.col),
  };
  const disabled: Partial<Record<Action, boolean>> = {
    [Action.FILTER_BY_VALUE]: active.row <= filterRow,
    [Action.MERGE_CELLS]: !edit.merge.canMerge,
    [Action.UNMERGE_CELLS]: !edit.merge.hasMerge,
    [Action.DELETE_NOTE]: !edit.note.activeNote,
    [Action.CREATE_PIVOT]: !source.pivot,
  };

  return {
    ...state,
    open,
    close,
    actions,
    disabled,
    isPivot: Boolean(activeSheet.pivot),
  };
}

export type SpreadsheetContextMenuController = ReturnType<
  typeof useSpreadsheetContextMenu
>;
