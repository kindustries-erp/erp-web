import * as React from "react";
import {
  applyStructureChange,
  canApplyStructureChange,
  normalizeSelectionRange,
  SpreadsheetStructureOp,
  type SelectionRange,
  type SpreadsheetSheet,
  type SpreadsheetStructureChange,
} from "../model";

export interface UseSpreadsheetStructureOpsParams {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  commitSheets: (
    updater: (prev: SpreadsheetSheet[]) => SpreadsheetSheet[],
  ) => void;
  setSelection: (range: SelectionRange) => void;
  onPivotLocked?: () => void;
}

/**
 * Chèn/xóa dòng, cột theo vùng đang chọn (số dòng/cột = kích thước vùng chọn, như Excel).
 * Mỗi thao tác là một lần commit, nên undo một bước. Trả `false` khi vượt giới hạn.
 */
export function useSpreadsheetStructureOps({
  activeSheet,
  selection,
  commitSheets,
  setSelection,
  onPivotLocked,
}: UseSpreadsheetStructureOpsParams) {
  const run = React.useCallback(
    (change: SpreadsheetStructureChange): boolean => {
      if (activeSheet.pivot) onPivotLocked?.();
      if (!canApplyStructureChange(activeSheet, change)) return false;
      commitSheets((prev) =>
        applyStructureChange(prev, activeSheet.id, change),
      );
      return true;
    },
    [activeSheet, commitSheets, onPivotLocked],
  );

  return React.useMemo(() => {
    const { minRow, maxRow, minCol, maxCol } =
      normalizeSelectionRange(selection);
    const rows = maxRow - minRow + 1;
    const cols = maxCol - minCol + 1;
    const keepTopLeft = (row: number, col: number) =>
      setSelection({ start: { row, col }, end: { row, col } });
    /** Chỗ bắt đầu khối sau khi dời tới chỗ chèn `to`. */
    const movedStart = (to: number, lo: number, n: number) =>
      to > lo ? to - n : to;
    return {
      /** Dời khối dòng đang chọn tới chỗ chèn `to`, rồi chọn lại cả khối. */
      moveRows: (to: number) => {
        const ok = run({
          op: SpreadsheetStructureOp.MOVE_ROWS,
          index: minRow,
          count: rows,
          to,
        });
        if (ok) {
          const r = movedStart(to, minRow, rows);
          setSelection({
            start: { row: r, col: 0 },
            end: { row: r + rows - 1, col: activeSheet.colCount - 1 },
          });
        }
        return ok;
      },
      moveCols: (to: number) => {
        const ok = run({
          op: SpreadsheetStructureOp.MOVE_COLS,
          index: minCol,
          count: cols,
          to,
        });
        if (ok) {
          const c = movedStart(to, minCol, cols);
          setSelection({
            start: { row: 0, col: c },
            end: { row: activeSheet.rowCount - 1, col: c + cols - 1 },
          });
        }
        return ok;
      },
      insertRowsAbove: () =>
        run({
          op: SpreadsheetStructureOp.INSERT_ROWS,
          index: minRow,
          count: rows,
        }),
      insertRowsBelow: () =>
        run({
          op: SpreadsheetStructureOp.INSERT_ROWS,
          index: maxRow + 1,
          count: rows,
        }),
      insertColsLeft: () =>
        run({
          op: SpreadsheetStructureOp.INSERT_COLS,
          index: minCol,
          count: cols,
        }),
      insertColsRight: () =>
        run({
          op: SpreadsheetStructureOp.INSERT_COLS,
          index: maxCol + 1,
          count: cols,
        }),
      deleteRows: () => {
        const ok = run({
          op: SpreadsheetStructureOp.DELETE_ROWS,
          index: minRow,
          count: rows,
        });
        if (ok) {
          keepTopLeft(
            Math.min(minRow, activeSheet.rowCount - rows - 1),
            minCol,
          );
        }
        return ok;
      },
      deleteCols: () => {
        const ok = run({
          op: SpreadsheetStructureOp.DELETE_COLS,
          index: minCol,
          count: cols,
        });
        if (ok) {
          keepTopLeft(
            minRow,
            Math.min(minCol, activeSheet.colCount - cols - 1),
          );
        }
        return ok;
      },
    };
  }, [
    selection,
    run,
    setSelection,
    activeSheet.rowCount,
    activeSheet.colCount,
  ]);
}
