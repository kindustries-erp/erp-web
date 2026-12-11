import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { remapMerges } from "./spreadsheet-merge.helper";
import {
  isRowStructureOp,
  remapIndex,
  type SpreadsheetStructureChange,
} from "./structure-ref-rewrite";

/** Danh sách chỉ số sau thao tác: bỏ phần bị xóa, sắp tăng dần; rỗng thì trả `undefined`. */
export function remapIndexList(
  list: number[] | undefined,
  change: SpreadsheetStructureChange,
): number[] | undefined {
  if (!list?.length) return list;
  const next = list
    .map((i) => remapIndex(i, change))
    .filter((i): i is number => i !== null)
    .sort((a, b) => a - b);
  return next.length ? next : undefined;
}

/** Phần dữ liệu sheet đi theo dòng/cột ngoài ô: dòng/cột ẩn tay và vùng gộp ô. */
export function remapSheetExtras(
  sheet: SpreadsheetSheet,
  change: SpreadsheetStructureChange,
): Pick<SpreadsheetSheet, "hiddenRows" | "hiddenCols" | "merges"> {
  const rowChange = isRowStructureOp(change.op);
  return {
    hiddenRows: rowChange
      ? remapIndexList(sheet.hiddenRows, change)
      : sheet.hiddenRows,
    hiddenCols: rowChange
      ? sheet.hiddenCols
      : remapIndexList(sheet.hiddenCols, change),
    merges: remapMerges(sheet.merges, change),
  };
}
