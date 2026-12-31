import * as React from "react";
import {
  mergeRange,
  mergeWouldLoseData,
  normalizeSelectionRange,
  unmergeRange,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

export interface UseSpreadsheetMergeOpsParams {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
}

/**
 * Gộp / hủy gộp ô theo vùng chọn. Vùng chọn có dữ liệu ngoài ô trên-trái thì
 * mở hộp xác nhận (`confirmOpen`) trước khi gộp, như Excel.
 */
export function useSpreadsheetMergeOps({
  activeSheet,
  selection,
  setSelection,
  updateActiveSheet,
}: UseSpreadsheetMergeOpsParams) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const n = normalizeSelectionRange(selection);
  const isMultiCell =
    !activeSheet.pivot && (n.minRow !== n.maxRow || n.minCol !== n.maxCol);
  const hasMerge = (activeSheet.merges ?? []).some(
    (m) =>
      m.row <= n.maxRow &&
      m.row + m.rowSpan - 1 >= n.minRow &&
      m.col <= n.maxCol &&
      m.col + m.colSpan - 1 >= n.minCol,
  );

  const doMerge = React.useCallback(() => {
    setConfirmOpen(false);
    updateActiveSheet((s) => mergeRange(s, selection));
    const box = normalizeSelectionRange(selection);
    setSelection({
      start: { row: box.minRow, col: box.minCol },
      end: { row: box.maxRow, col: box.maxCol },
    });
  }, [selection, setSelection, updateActiveSheet]);

  const mergeCells = React.useCallback(() => {
    if (!isMultiCell) return;
    if (mergeWouldLoseData(activeSheet, selection)) setConfirmOpen(true);
    else doMerge();
  }, [activeSheet, doMerge, isMultiCell, selection]);

  const unmergeCells = React.useCallback(() => {
    updateActiveSheet((s) => unmergeRange(s, selection));
  }, [selection, updateActiveSheet]);

  /** Nút toolbar: đang có vùng gộp thì hủy, không thì gộp. */
  const toggleMerge = React.useCallback(
    () => (hasMerge ? unmergeCells() : mergeCells()),
    [hasMerge, mergeCells, unmergeCells],
  );

  return {
    canMerge: isMultiCell,
    hasMerge,
    mergeCells,
    unmergeCells,
    toggleMerge,
    confirmOpen,
    confirmMerge: doMerge,
    cancelMerge: () => setConfirmOpen(false),
  };
}

export type SpreadsheetMergeOps = ReturnType<typeof useSpreadsheetMergeOps>;
