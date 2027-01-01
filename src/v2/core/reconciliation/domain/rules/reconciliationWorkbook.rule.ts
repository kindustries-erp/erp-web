import {
  SPREADSHEET_MAX_ROWS,
  SpreadsheetCellAlign,
  SpreadsheetCellFormat,
  formatCellAddress,
  type CellRawData,
  type CellStyle,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import type {
  SheetGridColumn,
  SheetGridRow,
  SheetGridTotal,
  SheetGridValue,
} from "../types/sheetGrid.types";
import { formatSheetCell } from "./sheetGrid.rule";

export interface ReconciliationWorkbookSource {
  key: string;
  label: string;
  columns: SheetGridColumn[];
  rows: SheetGridRow[];
  /** Hàng tổng như trên trang; chỉ đưa vào bản in. */
  totals?: SheetGridTotal[];
}

export const RECON_HEADER_STYLE: CellStyle = { bold: true, wrap: true };
export const RECON_SUM_HEADER_STYLE: CellStyle = {
  ...RECON_HEADER_STYLE,
  align: SpreadsheetCellAlign.RIGHT,
};
const NUMBER_STYLE: Partial<Record<SheetGridColumn["format"], CellStyle>> = {
  money: { format: SpreadsheetCellFormat.NUMBER },
  percent: { format: SpreadsheetCellFormat.PERCENT, decimalPlaces: 1 },
};
export const numberStyleOf = ({
  format,
}: Pick<SheetGridColumn, "format">): CellStyle | undefined =>
  NUMBER_STYLE[format];
/** Chữ mà bảng tính sẽ hiểu thành công thức, số hoặc đúng/sai. */
const NEEDS_QUOTE = /^(['=]|\s*(-?\d+(\.\d+)?(e[+-]?\d+)?|true|false)\s*$)/i;

export function toWorkbookCell(
  value: SheetGridValue | undefined,
  { format }: Pick<SheetGridColumn, "format">,
): CellRawData | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return { raw: String(value), style: NUMBER_STYLE[format] };
  }
  if (format === "date") return { raw: formatSheetCell(value, format) };
  return { raw: NEEDS_QUOTE.test(value) ? `'${value}` : value };
}

export const RECON_TOTAL_STYLE: CellStyle = { bold: true, bg: "#f3f4f6" };

/** Ô hàng tổng; cột chứa cả thu lẫn chi ghi hai dòng, không cộng lẫn. */
function toTotalCell(
  { label, cells }: SheetGridTotal,
  column: SheetGridColumn,
  index: number,
): CellRawData {
  const value = cells[column.key];
  if (typeof value === "number")
    return {
      raw: String(value),
      style: { ...RECON_TOTAL_STYLE, ...NUMBER_STYLE[column.format] },
    };
  if (value) {
    const text = (amount: number) => formatSheetCell(amount, column.format);
    return {
      raw: `↓ ${text(value.in)}\n↑ ${text(value.out)}`,
      style: { ...RECON_TOTAL_STYLE, align: SpreadsheetCellAlign.RIGHT },
    };
  }
  return { raw: index === 0 ? label : "", style: RECON_TOTAL_STYLE };
}

/** Hàng tổng và hàng tên cột ở đầu bảng tính. */
const HEAD_ROWS = 3;

/** Sheet dài hơn mức bảng tính nhận được, tính cả hàng tổng và tên cột. */
export const tooLongSheets = (sources: ReconciliationWorkbookSource[]) =>
  sources
    .filter(({ rows }) => rows.length + HEAD_ROWS > SPREADSHEET_MAX_ROWS)
    .map(({ label }) => label);

/** Các sheet đúng phần đang hiện, chỉ có số: dùng cho CSV và PDF. Bản PDF kèm hàng tổng. */
export const buildReconciliationWorkbook = (
  sources: ReconciliationWorkbookSource[],
  withTotals = false,
): SpreadsheetSheet[] =>
  sources.map(({ key, label, columns, rows, totals = [] }) => {
    const footer = withTotals ? totals : [];
    const cells: SpreadsheetSheet["cells"] = {};
    columns.forEach((column, c) => {
      cells[formatCellAddress(0, c)] = {
        raw: column.header,
        style: column.sum ? RECON_SUM_HEADER_STYLE : RECON_HEADER_STYLE,
      };
      rows.forEach((row, r) => {
        const cell = toWorkbookCell(row.cells[column.key], column);
        if (cell) cells[formatCellAddress(r + 1, c)] = cell;
      });
      footer.forEach((total, i) => {
        cells[formatCellAddress(rows.length + 1 + i, c)] = toTotalCell(
          total,
          column,
          c,
        );
      });
    });
    return {
      id: `recon-${key}`,
      name: label,
      rowCount: Math.max(50, rows.length + 1 + footer.length),
      colCount: Math.max(12, columns.length),
      colWidths: Object.fromEntries(columns.map((c, i) => [i, c.width])),
      freezeRow: 1,
      freezeCol: columns.filter((c) => c.pinned).length,
      cells,
    };
  });
