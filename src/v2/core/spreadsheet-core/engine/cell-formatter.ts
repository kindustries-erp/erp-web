import { SpreadsheetCellFormat } from "../domain/enums/spreadsheet.enum";
import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type {
  CellScalarValue,
  CellStyle,
} from "../domain/types/spreadsheet.types";

export function formatEvaluatedValue(
  value: CellScalarValue,
  style?: CellStyle,
): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "string") return value;
  if (!Number.isFinite(value)) return FormulaErrorCode.ERROR;

  const format = style?.format ?? SpreadsheetCellFormat.GENERAL;
  const decimals = style?.decimalPlaces;

  if (format === SpreadsheetCellFormat.CURRENCY_VND) {
    const rounded = new Intl.NumberFormat("vi-VN", {
      minimumFractionDigits: decimals ?? 0,
      maximumFractionDigits: decimals ?? 0,
    }).format(value);
    return `${rounded} ₫`;
  }

  if (format === SpreadsheetCellFormat.PERCENT) {
    const d = decimals ?? 2;
    const pct = new Intl.NumberFormat("vi-VN", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    }).format(value * 100);
    return `${pct}%`;
  }

  if (format === SpreadsheetCellFormat.NUMBER) {
    return new Intl.NumberFormat("vi-VN", {
      minimumFractionDigits: decimals ?? 0,
      maximumFractionDigits: decimals ?? 2,
    }).format(value);
  }

  if (decimals !== undefined) {
    return new Intl.NumberFormat("vi-VN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }

  // General number: clean floating point noise
  const clean = Number(value.toFixed(10));
  return String(clean);
}
