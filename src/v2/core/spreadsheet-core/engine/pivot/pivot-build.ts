import {
  SPREADSHEET_MAX_COLS,
  SPREADSHEET_MAX_ROWS,
} from "../../domain/spreadsheet.constants";
import type {
  SpreadsheetPivot,
  SpreadsheetPivotLabels,
} from "../../domain/types/pivot.types";
import type {
  CellRawData,
  SpreadsheetSheet,
} from "../../domain/types/spreadsheet.types";
import { formatCellAddress } from "../cell-address";
import { aggregatePivot } from "./pivot-aggregate";
import {
  buildPivotLayout,
  pivotValueStyle,
  type PivotLayout,
} from "./pivot-layout";
import {
  filterPivotRecords,
  readPivotSource,
  resolvePivotFields,
  type EvalMap,
  type PivotSource,
  type ResolvedPivotFields,
} from "./pivot-source";

export enum PivotIssueCode {
  /** Không còn sheet nguồn. */
  SOURCE_MISSING = "source_missing",
  /** Vùng nguồn chỉ còn tiêu đề. */
  EMPTY = "empty",
  /** Chưa chọn cột nào ở Hàng, Cột hoặc Giá trị. */
  NO_FIELDS = "no_fields",
  /** Kết quả vượt giới hạn của sheet nên không vẽ. */
  TOO_LARGE = "too_large",
  /** Dữ liệu nguồn lại lấy số từ chính pivot này. */
  CIRCULAR = "circular",
}

export interface PivotResult {
  source: PivotSource | null;
  fields: ResolvedPivotFields;
  layout: PivotLayout | null;
  /** Số ô không cộng được trong các cột giá trị. */
  skipped: { errors: number; texts: number };
  issue: { code: PivotIssueCode; rows?: number; cols?: number } | null;
}

export const emptyPivotResult = (
  code: PivotIssueCode,
  source: PivotSource | null = null,
  fields: ResolvedPivotFields = { rows: [], cols: [], values: [], filters: [] },
): PivotResult => ({
  source,
  fields,
  layout: null,
  skipped: { errors: 0, texts: 0 },
  issue: { code },
});

export function buildPivot(
  pivot: SpreadsheetPivot,
  sourceSheet: SpreadsheetSheet,
  evalMap: EvalMap,
  labels: SpreadsheetPivotLabels,
): PivotResult {
  const source = readPivotSource(
    sourceSheet,
    evalMap,
    pivot.range,
    labels.column,
  );
  const fields = resolvePivotFields(pivot, source.columns);
  if (!source.records.length)
    return emptyPivotResult(PivotIssueCode.EMPTY, source, fields);
  if (!fields.rows.length && !fields.cols.length && !fields.values.length)
    return emptyPivotResult(PivotIssueCode.NO_FIELDS, source, fields);

  const records = filterPivotRecords(source.records, fields.filters);
  const aggregation = aggregatePivot(records, fields);
  const valueStyles = fields.values.map((v) =>
    pivotValueStyle(
      v.aggregate,
      pivot.options.showAs,
      source.records
        .map((r) => r.cell(v.col))
        .find((c) => typeof c?.value === "number")?.style,
    ),
  );
  const layout = buildPivotLayout({
    aggregation,
    fields,
    pivot,
    labels,
    valueStyles,
  });
  const rows = layout.cells.length;
  const cols = layout.labelCols + layout.columns.length;
  if (rows > SPREADSHEET_MAX_ROWS || cols > SPREADSHEET_MAX_COLS)
    return {
      ...emptyPivotResult(PivotIssueCode.TOO_LARGE, source, fields),
      issue: { code: PivotIssueCode.TOO_LARGE, rows, cols },
    };
  return {
    source,
    fields,
    layout,
    skipped: aggregation.skipped,
    issue: null,
  };
}

const MIN_ROWS = 30;
const MIN_COLS = 12;

/** Sheet pivot với ô đã dựng; độ rộng cột người dùng kéo được giữ. */
export function pivotSheetWithCells(
  sheet: SpreadsheetSheet,
  layout: PivotLayout | null,
): SpreadsheetSheet {
  const cells: Record<string, CellRawData> = {};
  layout?.cells.forEach((line, row) =>
    line.forEach((cell, col) => {
      if (cell.raw !== "" || cell.style?.bg)
        cells[formatCellAddress(row, col)] = cell;
    }),
  );
  const cols = layout ? layout.labelCols + layout.columns.length : 0;
  const { filterRow, columnFilters, merges, hiddenRows, ...rest } = sheet;
  void [filterRow, columnFilters, merges, hiddenRows];
  return {
    ...rest,
    rowCount: Math.max(MIN_ROWS, layout?.cells.length ?? 0),
    colCount: Math.max(MIN_COLS, cols),
    colWidths: {
      ...Object.fromEntries(
        Array.from({ length: layout?.labelCols ?? 0 }, (_, i) => [i, 180]),
      ),
      ...sheet.colWidths,
    },
    freezeRow: layout?.headerRows ?? 0,
    freezeCol: layout?.labelCols ?? 0,
    cells,
  };
}
