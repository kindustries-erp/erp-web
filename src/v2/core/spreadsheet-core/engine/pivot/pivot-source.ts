import type {
  SpreadsheetPivot,
  SpreadsheetPivotField,
  SpreadsheetPivotFilterField,
  SpreadsheetPivotRange,
} from "../../domain/types/pivot.types";
import type {
  EvaluatedCell,
  SelectionRange,
  SpreadsheetSheet,
} from "../../domain/types/spreadsheet.types";
import {
  colIndexToLetters,
  formatCellAddress,
  normalizeSelectionRange,
} from "../cell-address";
import { isBlankCell, pivotKeyOf } from "./pivot-key.helper";

export type EvalMap = Record<string, EvaluatedCell>;

/** Một dòng dữ liệu nguồn. */
export interface PivotRecord {
  row: number;
  cell: (col: number) => EvaluatedCell | undefined;
}

export interface PivotSourceColumn {
  col: number;
  title: string;
}

export interface PivotSource {
  /** Vùng thật sự đọc, gồm cả dòng mới gõ ngay bên dưới. */
  range: SpreadsheetPivotRange;
  columns: PivotSourceColumn[];
  records: PivotRecord[];
}

const rowIsBlank = (
  evalMap: EvalMap,
  row: number,
  minCol: number,
  maxCol: number,
) => {
  for (let col = minCol; col <= maxCol; col += 1)
    if (!isBlankCell(evalMap[formatCellAddress(row, col)])) return false;
  return true;
};

export function readPivotSource(
  sheet: Pick<SpreadsheetSheet, "rowCount">,
  evalMap: EvalMap,
  range: SpreadsheetPivotRange,
  /** Chữ thay tên cột trống, ví dụ "Cột" → "Cột C". */
  columnWord: string,
): PivotSource {
  const { minRow, minCol, maxCol } = range;
  let maxRow = Math.min(range.maxRow, sheet.rowCount - 1);
  while (
    !range.exact &&
    maxRow + 1 < sheet.rowCount &&
    !rowIsBlank(evalMap, maxRow + 1, minCol, maxCol)
  )
    maxRow += 1;

  const columns: PivotSourceColumn[] = [];
  for (let col = minCol; col <= maxCol; col += 1) {
    const title = evalMap[formatCellAddress(minRow, col)]?.display.trim();
    columns.push({
      col,
      title: title || `${columnWord} ${colIndexToLetters(col)}`,
    });
  }
  const records: PivotRecord[] = [];
  for (let row = minRow + 1; row <= maxRow; row += 1) {
    if (rowIsBlank(evalMap, row, minCol, maxCol)) continue;
    records.push({ row, cell: (col) => evalMap[formatCellAddress(row, col)] });
  }
  return { range: { ...range, maxRow }, columns, records };
}

/**
 * Tìm lại cột của một trường: tiêu đề ở vị trí cũ đã khác thì theo tên (cột bị cắt dán đi chỗ khác);
 * không còn tên đó thì coi như người dùng đổi tên cột, giữ vị trí. Ra ngoài vùng nguồn thì bỏ trường.
 */
function resolveField<T extends { col: number; title: string }>(
  field: T,
  columns: PivotSourceColumn[],
): T | null {
  const here = columns.find((c) => c.col === field.col);
  if (here?.title === field.title) return field;
  const named = columns.filter((c) => c.title === field.title);
  const found = named.length === 1 ? named[0] : here;
  return found ? { ...field, col: found.col, title: found.title } : null;
}

const resolveAll = <T extends { col: number; title: string }>(
  fields: T[],
  columns: PivotSourceColumn[],
) =>
  fields.map((f) => resolveField(f, columns)).filter((f): f is T => f !== null);

export type ResolvedPivotFields = Pick<
  SpreadsheetPivot,
  "rows" | "cols" | "values" | "filters"
>;

export const resolvePivotFields = (
  pivot: SpreadsheetPivot,
  columns: PivotSourceColumn[],
): ResolvedPivotFields => ({
  rows: resolveAll(pivot.rows, columns),
  cols: resolveAll(pivot.cols, columns),
  values: resolveAll(pivot.values, columns),
  filters: resolveAll(pivot.filters, columns),
});

export function filterPivotRecords(
  records: PivotRecord[],
  filters: SpreadsheetPivotFilterField[],
): PivotRecord[] {
  const active = filters
    .filter((f) => f.excluded.length > 0)
    .map((f) => ({ ...f, excluded: new Set(f.excluded) }));
  if (!active.length) return records;
  return records.filter((record) =>
    active.every(
      (f) => !f.excluded.has(pivotKeyOf(record.cell(f.col), f.dateGroup).key),
    ),
  );
}

/** Đường dẫn khóa của một dòng dữ liệu theo các trường Hàng hoặc Cột. */
export const recordPath = (
  record: PivotRecord,
  fields: SpreadsheetPivotField[],
) => fields.map((f) => pivotKeyOf(record.cell(f.col), f.dateGroup));

/** Ngay dưới vùng chọn còn dữ liệu nghĩa là người dùng cố ý lấy một phần: giữ đúng vùng đó. */
export function markExactRange(
  sheet: Pick<SpreadsheetSheet, "rowCount">,
  evalMap: EvalMap,
  range: SpreadsheetPivotRange,
): SpreadsheetPivotRange {
  const { minRow, maxRow, minCol, maxCol } = range;
  const more =
    maxRow + 1 < sheet.rowCount &&
    !rowIsBlank(evalMap, maxRow + 1, minCol, maxCol);
  return { minRow, maxRow, minCol, maxCol, ...(more ? { exact: true } : {}) };
}

/** Bảng quanh ô đang đứng: nới ra bốn phía tới khi gặp dòng và cột trống. */
function regionAround(
  sheet: SpreadsheetSheet,
  evalMap: EvalMap,
  row: number,
  col: number,
): SpreadsheetPivotRange {
  const r = { minRow: row, maxRow: row, minCol: col, maxCol: col };
  const filledCol = (c: number) => {
    for (let i = r.minRow; i <= r.maxRow; i += 1)
      if (!isBlankCell(evalMap[formatCellAddress(i, c)])) return true;
    return false;
  };
  const filledRow = (i: number) =>
    !rowIsBlank(
      evalMap,
      i,
      Math.max(0, r.minCol - 1),
      Math.min(sheet.colCount - 1, r.maxCol + 1),
    );
  for (let grew = true; grew; ) {
    grew = false;
    while (r.minRow > 0 && filledRow(r.minRow - 1)) {
      r.minRow -= 1;
      grew = true;
    }
    while (r.maxRow < sheet.rowCount - 1 && filledRow(r.maxRow + 1)) {
      r.maxRow += 1;
      grew = true;
    }
    while (r.minCol > 0 && filledCol(r.minCol - 1)) {
      r.minCol -= 1;
      grew = true;
    }
    while (r.maxCol < sheet.colCount - 1 && filledCol(r.maxCol + 1)) {
      r.maxCol += 1;
      grew = true;
    }
  }
  return r;
}

/** Vùng nguồn từ vùng đang chọn (nhiều dòng) hoặc bảng quanh ô đang đứng; null khi không đủ dữ liệu. */
export function detectPivotRange(
  sheet: SpreadsheetSheet,
  evalMap: EvalMap,
  selection: SelectionRange,
): SpreadsheetPivotRange | null {
  const picked = normalizeSelectionRange(selection);
  const range =
    picked.maxRow > picked.minRow
      ? { ...picked }
      : regionAround(sheet, evalMap, picked.minRow, picked.minCol);
  // Bảng đang bật bộ lọc: hàng có nút lọc là hàng tên cột, các hàng tổng phía trên không thuộc dữ liệu.
  const { filterRow, filterColRange } = sheet;
  if (
    picked.maxRow === picked.minRow &&
    typeof filterRow === "number" &&
    filterRow >= range.minRow &&
    filterRow < range.maxRow
  ) {
    range.minRow = filterRow;
    // Cột phụ nằm ngoài vùng lọc thì bỏ.
    const [from, to] = filterColRange ?? [range.minCol, range.maxCol];
    if (picked.minCol >= from && picked.maxCol <= to) {
      range.minCol = Math.max(range.minCol, from);
      range.maxCol = Math.min(range.maxCol, to);
    }
  }
  const blankRow = (row: number) =>
    rowIsBlank(evalMap, row, range.minCol, range.maxCol);
  const blankCol = (col: number) => {
    for (let row = range.minRow; row <= range.maxRow; row += 1)
      if (!isBlankCell(evalMap[formatCellAddress(row, col)])) return false;
    return true;
  };
  while (range.minRow < range.maxRow && blankRow(range.minRow))
    range.minRow += 1;
  while (range.maxRow > range.minRow && blankRow(range.maxRow))
    range.maxRow -= 1;
  while (range.minCol < range.maxCol && blankCol(range.minCol))
    range.minCol += 1;
  while (range.maxCol > range.minCol && blankCol(range.maxCol))
    range.maxCol -= 1;
  return range.maxRow > range.minRow
    ? markExactRange(sheet, evalMap, range)
    : null;
}
