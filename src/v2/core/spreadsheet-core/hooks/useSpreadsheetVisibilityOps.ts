import * as React from "react";
import {
  hiddenBlockAt,
  hiddenSet,
  normalizeSelectionRange,
  setHidden,
  type HiddenAxis,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

export interface UseSpreadsheetVisibilityOpsParams {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
}

/**
 * Ẩn/hiện dòng, cột theo vùng chọn (Ctrl+9 / Ctrl+Shift+9, Ctrl+0 / Ctrl+Shift+0 như Excel).
 * Hiện: mọi dòng/cột ẩn trong vùng chọn; vùng chọn chỉ một dòng/cột thì hiện cả khối ẩn sát hai bên.
 */
export function useSpreadsheetVisibilityOps({
  activeSheet,
  selection,
  updateActiveSheet,
}: UseSpreadsheetVisibilityOpsParams) {
  const apply = React.useCallback(
    (axis: HiddenAxis, hide: boolean) => {
      const n = normalizeSelectionRange(selection);
      let [lo, hi] =
        axis === "row" ? [n.minRow, n.maxRow] : [n.minCol, n.maxCol];
      if (!hide) {
        const set = hiddenSet(activeSheet, axis);
        lo = (hiddenBlockAt(set, lo - 1) ?? [lo])[0];
        hi = (hiddenBlockAt(set, hi + 1) ?? [hi, hi])[1];
      }
      updateActiveSheet((s) => setHidden(s, axis, lo, hi, hide));
    },
    [activeSheet, selection, updateActiveSheet],
  );

  /** Double-click dấu ẩn trên header: hiện cả khối ẩn chứa `index`. */
  const unhideBlockAt = React.useCallback(
    (axis: HiddenAxis, index: number) => {
      const block = hiddenBlockAt(hiddenSet(activeSheet, axis), index);
      if (block) {
        updateActiveSheet((s) => setHidden(s, axis, block[0], block[1], false));
      }
    },
    [activeSheet, updateActiveSheet],
  );

  return React.useMemo(
    () => ({
      hideRows: () => apply("row", true),
      unhideRows: () => apply("row", false),
      hideCols: () => apply("col", true),
      unhideCols: () => apply("col", false),
      unhideBlockAt,
    }),
    [apply, unhideBlockAt],
  );
}
