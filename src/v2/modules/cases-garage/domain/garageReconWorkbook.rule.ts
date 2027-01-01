import {
  formatSheetCell,
  type SheetGridColumn,
  type SheetGridRow,
  type SheetGridTotal,
  type SheetGridValue,
} from "@/v2/core/reconciliation";
import {
  SPREADSHEET_MAX_ROWS,
  SpreadsheetCellAlign,
  SpreadsheetCellFormat,
  formatCellAddress,
  type CellRawData,
  type CellStyle,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";

export interface GarageReconWorkbookSource {
  key: string;
  label: string;
  columns: SheetGridColumn[];
  rows: SheetGridRow[];
  /** Hàng tổng như trên trang; chỉ đưa vào bản in. */
  totals?: SheetGridTotal[];
}

const HEADER: CellStyle = { bold: true, wrap: true };
const NUMBER_STYLE: Partial<Record<SheetGridColumn["format"], CellStyle>> = {
  money: { format: SpreadsheetCellFormat.NUMBER },
  percent: { format: SpreadsheetCellFormat.PERCENT, decimalPlaces: 1 },
};
/** Chữ mà bảng tính sẽ hiểu thành công thức, số hoặc đúng/sai. */
const NEEDS_QUOTE = /^(['=]|\s*(-?\d+(\.\d+)?(e[+-]?\d+)?|true|false)\s*$)/i;

function toCell(
  value: SheetGridValue | undefined,
  { format }: SheetGridColumn,
): CellRawData | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return { raw: String(value), style: NUMBER_STYLE[format] };
  }
  if (format === "date") return { raw: formatSheetCell(value, format) };
  return { raw: NEEDS_QUOTE.test(value) ? `'${value}` : value };
}

const TOTAL: CellStyle = { bold: true, bg: "#f3f4f6" };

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
      style: { ...TOTAL, ...NUMBER_STYLE[column.format] },
    };
  if (value) {
    const text = (amount: number) => formatSheetCell(amount, column.format);
    return {
      raw: `↓ ${text(value.in)}\n↑ ${text(value.out)}`,
      style: { ...TOTAL, align: SpreadsheetCellAlign.RIGHT },
    };
  }
  return { raw: index === 0 ? label : "", style: TOTAL };
}

/** Sheet dài hơn mức bảng tính nhận được (tính cả dòng tiêu đề). */
export const tooLongSheets = (sources: GarageReconWorkbookSource[]) =>
  sources
    .filter(({ rows }) => rows.length + 1 > SPREADSHEET_MAX_ROWS)
    .map(({ label }) => label);

/** Các sheet đối soát thành bảng tính. Mặc định không kèm dòng tổng, để lập pivot không cộng hai lần. */
export const buildGarageReconWorkbook = (
  sources: GarageReconWorkbookSource[],
  withTotals = false,
): SpreadsheetSheet[] =>
  sources.map(({ key, label, columns, rows, totals = [] }) => {
    const footer = withTotals ? totals : [];
    const cells: SpreadsheetSheet["cells"] = {};
    columns.forEach((column, c) => {
      cells[formatCellAddress(0, c)] = {
        raw: column.header,
        style: column.sum
          ? { ...HEADER, align: SpreadsheetCellAlign.RIGHT }
          : HEADER,
      };
      rows.forEach((row, r) => {
        const cell = toCell(row.cells[column.key], column);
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
