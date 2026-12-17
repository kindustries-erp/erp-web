import { SpreadsheetFreezeMode } from "../domain/enums/spreadsheet.enum";
import {
  SPREADSHEET_MAX_FREEZE_COLS,
  SPREADSHEET_MAX_FREEZE_ROWS,
} from "../domain/spreadsheet.constants";
import type {
  CellCoord,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";

/** Đặt `freezeRow`/`freezeCol` theo chế độ; giới hạn bởi hằng MAX_FREEZE_*. */
export function applyFreezeMode(
  sheet: SpreadsheetSheet,
  mode: SpreadsheetFreezeMode,
  active: CellCoord,
): SpreadsheetSheet {
  const byMode: Record<SpreadsheetFreezeMode, [number, number]> = {
    [SpreadsheetFreezeMode.NONE]: [0, 0],
    [SpreadsheetFreezeMode.FIRST_ROW]: [1, 0],
    [SpreadsheetFreezeMode.FIRST_COL]: [0, 1],
    [SpreadsheetFreezeMode.AT_SELECTION]: [active.row, active.col],
  };
  const [rows, cols] = byMode[mode];
  return {
    ...sheet,
    freezeRow: Math.min(rows, SPREADSHEET_MAX_FREEZE_ROWS),
    freezeCol: Math.min(cols, SPREADSHEET_MAX_FREEZE_COLS),
  };
}

/**
 * Vị trí `left` (px) của từng cột cố định, tính từ mép trái lưới
 * (sau cột số dòng rộng `rowHeaderWidth`). Mảng rỗng nếu không cố định cột.
 */
export function frozenColOffsets(
  sheet: SpreadsheetSheet,
  defaultWidth: number,
  rowHeaderWidth: number,
): number[] {
  const count = Math.min(sheet.freezeCol ?? 0, sheet.colCount);
  const offsets: number[] = [];
  let left = rowHeaderWidth;
  const hidden = new Set(sheet.hiddenCols ?? []);
  for (let col = 0; col < count; col += 1) {
    offsets.push(left);
    if (hidden.has(col)) continue;
    left += sheet.colWidths?.[String(col)] ?? defaultWidth;
  }
  return offsets;
}

export interface AutofitEntry {
  text: string;
  fontSize?: number;
  bold?: boolean;
}

export interface AutofitOptions {
  min: number;
  max: number;
  /** Phần đệm ngang của ô (padding + viền + nút lọc nếu có). */
  padding: number;
}

/** Độ rộng cột vừa nội dung dài nhất (đo bằng `measure`), kẹp trong [min, max]. */
export function computeAutofitWidth(
  entries: AutofitEntry[],
  measure: (entry: AutofitEntry) => number,
  { min, max, padding }: AutofitOptions,
): number {
  const widest = entries.reduce(
    (acc, entry) => (entry.text ? Math.max(acc, measure(entry)) : acc),
    0,
  );
  return Math.max(min, Math.min(max, Math.ceil(widest + padding)));
}
