import * as React from "react";
import {
  copyCells,
  applyFillHandle,
  expandRangeCoords,
  formatCellAddress,
  fillSelectionWithRaw,
  type CellCoord,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";
import { setColumnFilterValues } from "./spreadsheetState.helper";
import { useSpreadsheetFindReplace } from "./useSpreadsheetFindReplace";
import { useSpreadsheetMergeOps } from "./useSpreadsheetMergeOps";
import { useSpreadsheetNoteOps } from "./useSpreadsheetNoteOps";
import { useSpreadsheetStructureOps } from "./useSpreadsheetStructureOps";
import { useSpreadsheetVisibilityOps } from "./useSpreadsheetVisibilityOps";

export interface UseSpreadsheetEditOpsParams {
  activeSheet: SpreadsheetSheet;
  activeEvalMap: Record<string, EvaluatedCell>;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  commitSheets: (
    updater: (prev: SpreadsheetSheet[]) => SpreadsheetSheet[],
  ) => void;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
  onPivotLocked?: () => void;
}

/** Gom các thao tác sửa kiểu Excel (chèn/xóa dòng cột, fill handle, Ctrl+Enter, tìm/thay thế) để trang chỉ ghép một hook. */
export function useSpreadsheetEditOps(state: UseSpreadsheetEditOpsParams) {
  const structure = useSpreadsheetStructureOps(state);
  const find = useSpreadsheetFindReplace(state);
  const visibility = useSpreadsheetVisibilityOps(state);
  const merge = useSpreadsheetMergeOps(state);
  const note = useSpreadsheetNoteOps(state);
  const { updateActiveSheet, selection, setSelection, activeEvalMap } = state;

  const fillRange = React.useCallback(
    (target: SelectionRange) => {
      updateActiveSheet((s) => applyFillHandle(s, selection, target));
      setSelection(target);
    },
    [updateActiveSheet, selection, setSelection],
  );

  /** Ctrl+Enter: điền giá trị đang sửa vào cả vùng chọn, vùng chọn giữ nguyên. */
  const fillSelection = React.useCallback(
    (raw: string) =>
      updateActiveSheet((s) => fillSelectionWithRaw(s, selection, raw)),
    [updateActiveSheet, selection],
  );

  /** Delete/Backspace: xóa nội dung, giữ định dạng ô (như Excel). */
  const clearContents = React.useCallback(() => {
    const coords = expandRangeCoords(selection.start, selection.end);
    updateActiveSheet((sheet) => {
      const nextCells = copyCells(sheet.cells);
      for (const { row, col } of coords) {
        const addr = formatCellAddress(row, col);
        if (nextCells[addr]) nextCells[addr] = { ...nextCells[addr], raw: "" };
      }
      return { ...sheet, cells: nextCells };
    });
  }, [updateActiveSheet, selection]);

  /** Lọc cột theo giá trị ô (menu chuột phải); chưa có dòng lọc thì lấy dòng 1 làm tiêu đề. */
  const filterByCellValue = React.useCallback(
    (cell: CellCoord) => {
      const display =
        activeEvalMap[formatCellAddress(cell.row, cell.col)]?.display ?? "";
      updateActiveSheet((sheet) =>
        setColumnFilterValues(
          { ...sheet, filterRow: sheet.filterRow ?? 0 },
          cell.col,
          [display],
        ),
      );
    },
    [activeEvalMap, updateActiveSheet],
  );

  return {
    structure,
    visibility,
    merge,
    note,
    fillRange,
    fillSelection,
    clearContents,
    filterByCellValue,
    find,
  };
}

export type SpreadsheetEditOps = ReturnType<typeof useSpreadsheetEditOps>;
