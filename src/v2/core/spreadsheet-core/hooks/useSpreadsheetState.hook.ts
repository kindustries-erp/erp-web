import * as React from "react";
import {
  applyFreezeMode,
  formatCellAddress,
  type SpreadsheetFreezeMode,
  type CellStyle,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";
import {
  buildAutoSumForCell,
  fillDownSelection,
  fillRightSelection,
} from "./spreadsheetShortcuts.helper";
import {
  applyBorderToRange,
  applyStyleToRange,
  clearFormatInRange,
  computeSelectionStats,
  computeVisibleRowSet,
  createDefaultSheet,
  setColumnFilterValues,
  sortSheetByColumn,
  todayIsoDate,
  toggleFilterRow,
  updateCellInSheet,
  type BorderPreset,
} from "./spreadsheetState.helper";
import type { SpreadsheetDraftSnapshot } from "./useSpreadsheetDraft";
import { usePivotWorkbook } from "./usePivotWorkbook";
import { useSpreadsheetHistory } from "./useSpreadsheetHistory";

const DEFAULT_SELECTION: SelectionRange = {
  start: { row: 0, col: 0 },
  end: { row: 0, col: 0 },
};

export interface UseSpreadsheetStateOptions {
  /** Người dùng vừa thử sửa sheet pivot (chỉ xem). */
  onPivotLocked?: () => void;
}

/** `initial`: nháp khôi phục khi quay lại tab (xem useSpreadsheetDraft). */
export function useSpreadsheetState(
  initial?: SpreadsheetDraftSnapshot | null,
  { onPivotLocked }: UseSpreadsheetStateOptions = {},
) {
  const [workbookId, setWorkbookId] = React.useState<string | null>(
    initial?.workbookId ?? null,
  );
  const [title, setTitle] = React.useState(
    initial?.title ?? "Bảng tính chưa đặt tên",
  );
  const {
    sheets: rawSheets,
    isDirty,
    setIsDirty,
    canUndo,
    canRedo,
    commitSheets,
    undo,
    redo,
    resetSheets,
  } = useSpreadsheetHistory(
    () => initial?.sheets ?? [createDefaultSheet(1)],
    initial?.isDirty ?? false,
  );
  const [activeSheetId, setActiveSheetId] = React.useState<string>(
    () => initial?.activeSheetId ?? rawSheets[0].id,
  );
  const [selection, setSelection] = React.useState<SelectionRange>(
    initial?.selection ?? DEFAULT_SELECTION,
  );

  const { sheets, evaluated, pivots } = usePivotWorkbook(rawSheets);
  const activeSheet = React.useMemo(
    () => sheets.find((s) => s.id === activeSheetId) ?? sheets[0],
    [sheets, activeSheetId],
  );

  const activeEvalMap = evaluated[activeSheet.id] ?? {};

  const isLocked = Boolean(activeSheet.pivot);
  const patchActiveSheet = React.useCallback(
    (updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet) => {
      commitSheets((prev) =>
        prev.map((s) => (s.id === activeSheet.id ? updater(s) : s)),
      );
    },
    [activeSheet.id, commitSheets],
  );
  /** Mọi thao tác sửa nội dung đi qua đây; sheet pivot do engine dựng nên không nhận. */
  const updateActiveSheet = React.useCallback(
    (updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet) => {
      if (isLocked) onPivotLocked?.();
      else patchActiveSheet(updater);
    },
    [isLocked, onPivotLocked, patchActiveSheet],
  );
  /** Độ rộng cột chỉ là cách hiện nên sheet pivot cũng đổi được. */
  const resizeCol = (col: number, width: number) =>
    patchActiveSheet((s) => ({
      ...s,
      colWidths: { ...s.colWidths, [String(col)]: width },
    }));

  const setCellValue = (addr: string, raw: string) =>
    updateActiveSheet((s) => updateCellInSheet(s, addr, raw));
  const applyStyle = (patch: Partial<CellStyle>) =>
    updateActiveSheet((s) => applyStyleToRange(s, selection, patch));
  const applyBorder = (preset: BorderPreset) =>
    updateActiveSheet((s) => applyBorderToRange(s, selection, preset));
  const clearFormat = () =>
    updateActiveSheet((s) => clearFormatInRange(s, selection));
  const setFreeze = (mode: SpreadsheetFreezeMode) =>
    updateActiveSheet((s) => applyFreezeMode(s, mode, selection.start));
  const toggleAutoFilter = () =>
    updateActiveSheet((s) => toggleFilterRow(s, selection));
  const setColumnFilter = (col: number, allowedValues: string[] | null) =>
    updateActiveSheet((s) => setColumnFilterValues(s, col, allowedValues));
  const sortColumn = (col: number, dir: "asc" | "desc") =>
    updateActiveSheet((s) => sortSheetByColumn(s, col, dir, activeEvalMap));
  const fillDown = () =>
    updateActiveSheet((s) => fillDownSelection(s, selection));
  const fillRight = () =>
    updateActiveSheet((s) => fillRightSelection(s, selection));
  const active = selection.start;
  const activeAddr = formatCellAddress(active.row, active.col);
  const autoSum = () =>
    setCellValue(activeAddr, buildAutoSumForCell(activeSheet, active));
  const insertToday = () => setCellValue(activeAddr, todayIsoDate());

  const visibleRows = React.useMemo(
    () => computeVisibleRowSet(activeSheet, activeEvalMap),
    [activeSheet, activeEvalMap],
  );

  const stats = React.useMemo(
    () => computeSelectionStats(selection, activeEvalMap),
    [selection, activeEvalMap],
  );

  const loadWorkbook = React.useCallback(
    (data: {
      id?: string | null;
      title: string;
      sheets: SpreadsheetSheet[];
      activeSheetId?: string | null;
      /** Dữ liệu chưa có trên server (nhập từ file). */
      dirty?: boolean;
    }) => {
      const safeSheets =
        data.sheets.length > 0 ? data.sheets : [createDefaultSheet(1)];
      setWorkbookId(data.id ?? null);
      setTitle(data.title);
      resetSheets(safeSheets, data.dirty);
      setActiveSheetId(data.activeSheetId || safeSheets[0].id);
      setSelection(DEFAULT_SELECTION);
    },
    [resetSheets],
  );

  return {
    workbookId,
    setWorkbookId,
    title,
    setTitle: (t: string) => {
      setTitle(t);
      setIsDirty(true);
    },
    sheets,
    evaluated,
    pivots,
    activeSheet,
    activeSheetId: activeSheet.id,
    isLocked,
    onPivotLocked,
    resizeCol,
    setActiveSheetId,
    selection,
    setSelection,
    activeEvalMap,
    visibleRows,
    stats,
    isDirty,
    markSaved: () => setIsDirty(false),
    canUndo,
    canRedo,
    undo,
    redo,
    commitSheets,
    updateActiveSheet,
    setCellValue,
    applyStyle,
    applyBorder,
    clearFormat,
    setFreeze,
    toggleAutoFilter,
    setColumnFilter,
    sortColumn,
    fillDown,
    fillRight,
    autoSum,
    insertToday,
    loadWorkbook,
  };
}
