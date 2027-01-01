import type {
  SpreadsheetPivot,
  SpreadsheetPivotRange,
} from "../../domain/types/pivot.types";
import type { SpreadsheetSheet } from "../../domain/types/spreadsheet.types";
import { formatSelectionRef, parseRangeRef } from "../cell-address";
import { markExactRange, readPivotSource, type EvalMap } from "./pivot-source";

export enum PivotRangeError {
  /** Không đúng dạng `Sheet!A1:F120`. */
  INVALID = "invalid",
  SHEET_MISSING = "sheet_missing",
  SHEET_IS_PIVOT = "sheet_is_pivot",
  /** Không có dòng dữ liệu nào dưới dòng tên cột. */
  NO_DATA = "no_data",
}

export type PivotRangeResult =
  | { sheet: SpreadsheetSheet; range: SpreadsheetPivotRange; error?: undefined }
  | { error: PivotRangeError; sheetName?: string };

/** "Chi tiết!A1:F120"; tên có dấu cách hoặc ký hiệu thì đặt trong nháy đơn như Excel. */
export function formatPivotRange(
  sheetName: string,
  range: SpreadsheetPivotRange,
): string {
  const name = /^[\p{L}\p{N}_.]+$/u.test(sheetName)
    ? sheetName
    : `'${sheetName.replace(/'/g, "''")}'`;
  return `${name}!${formatSelectionRef({
    start: { row: range.minRow, col: range.minCol },
    end: { row: range.maxRow, col: range.maxCol },
  })}`;
}

/** Kiểm một vùng trước khi dùng: sheet thường, còn trong sheet, có ít nhất một dòng dữ liệu. */
export function checkPivotRange(
  sheet: SpreadsheetSheet,
  evalMap: EvalMap,
  range: SpreadsheetPivotRange,
): PivotRangeResult {
  if (sheet.pivot) return { error: PivotRangeError.SHEET_IS_PIVOT };
  const inside = {
    ...range,
    maxRow: Math.min(range.maxRow, sheet.rowCount - 1),
    maxCol: Math.min(range.maxCol, sheet.colCount - 1),
  };
  const isOutside =
    inside.minRow >= inside.maxRow || inside.minCol > inside.maxCol;
  if (
    isOutside ||
    !readPivotSource(sheet, evalMap, { ...inside, exact: true }, "").records
      .length
  )
    return { error: PivotRangeError.NO_DATA };
  return { sheet, range: markExactRange(sheet, evalMap, inside) };
}

/** Đọc vùng người dùng gõ; không ghi tên sheet thì hiểu là sheet nguồn đang dùng. */
export function parsePivotRange(
  text: string,
  sheets: SpreadsheetSheet[],
  evaluated: Record<string, EvalMap>,
  currentSheetId: string,
): PivotRangeResult {
  const cut = text.lastIndexOf("!");
  const ref = parseRangeRef(text.slice(cut + 1).toUpperCase());
  if (!ref) return { error: PivotRangeError.INVALID };
  const name = text
    .slice(0, Math.max(0, cut))
    .trim()
    .replace(/^'(.*)'$/, "$1")
    .replace(/''/g, "'");
  const sheet = sheets.find((s) =>
    name
      ? s.name.toLowerCase() === name.toLowerCase()
      : s.id === currentSheetId,
  );
  if (!sheet) return { error: PivotRangeError.SHEET_MISSING, sheetName: name };
  const { start, end } = ref;
  return checkPivotRange(sheet, evaluated[sheet.id] ?? {}, {
    minRow: Math.min(start.row, end.row),
    maxRow: Math.max(start.row, end.row),
    minCol: Math.min(start.col, end.col),
    maxCol: Math.max(start.col, end.col),
  });
}

/** Đổi vùng nguồn: trường tìm lại theo tên cột; cột không còn trong vùng mới thì bỏ và trả tên. */
export function changePivotSource(
  pivot: SpreadsheetPivot,
  sheet: SpreadsheetSheet,
  evalMap: EvalMap,
  range: SpreadsheetPivotRange,
  columnWord: string,
): { pivot: SpreadsheetPivot; dropped: string[] } {
  const { columns } = readPivotSource(sheet, evalMap, range, columnWord);
  const dropped = new Set<string>();
  const keep = <T extends { col: number; title: string }>(fields: T[]): T[] =>
    fields.flatMap((field) => {
      const named = columns.filter((c) => c.title === field.title);
      const found = named.find((c) => c.col === field.col) ?? named[0];
      if (found) return [{ ...field, col: found.col }];
      dropped.add(field.title);
      return [];
    });
  return {
    pivot: {
      ...pivot,
      sourceSheetId: sheet.id,
      range,
      rows: keep(pivot.rows),
      cols: keep(pivot.cols),
      values: keep(pivot.values),
      filters: keep(pivot.filters),
    },
    dropped: [...dropped],
  };
}
