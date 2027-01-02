import { SpreadsheetCellFormat } from "../domain/enums/spreadsheet.enum";
import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type {
  CellScalarValue,
  CellStyle,
} from "../domain/types/spreadsheet.types";

const formats = new Map<string, Intl.NumberFormat>();
/** Dựng bộ định dạng số tốn hơn nhiều so với dùng nó: bảng vài chục nghìn ô dùng lại một bộ cho mỗi kiểu. */
function numberFormat(min: number, max: number): Intl.NumberFormat {
  const key = `${min}|${max}`;
  const known = formats.get(key);
  if (known) return known;
  const created = new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  });
  formats.set(key, created);
  return created;
}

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
    const rounded = numberFormat(decimals ?? 0, decimals ?? 0).format(value);
    return `${rounded} ₫`;
  }

  if (format === SpreadsheetCellFormat.PERCENT) {
    const d = decimals ?? 2;
    const pct = numberFormat(d, d).format(value * 100);
    return `${pct}%`;
  }

  if (format === SpreadsheetCellFormat.NUMBER) {
    return numberFormat(decimals ?? 0, decimals ?? 2).format(value);
  }

  if (decimals !== undefined) {
    return numberFormat(decimals, decimals).format(value);
  }

  // General number: clean floating point noise
  const clean = Number(value.toFixed(10));
  return String(clean);
}
