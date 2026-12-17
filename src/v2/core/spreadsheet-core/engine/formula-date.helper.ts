import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import { FormulaEvalError } from "./formula-values.helper";

const DAY_MS = 86_400_000;
/** Mốc số serial ngày của Excel (hệ 1900): serial 1 = 01/01/1900. */
const EXCEL_EPOCH_MS = Date.UTC(1899, 11, 30);
const VN_DATE_RE =
  /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/;
const ISO_DATE_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/;

const pad2 = (n: number) => String(n).padStart(2, "0");

function utcDate(year: number, month: number, day: number): Date {
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    throw new FormulaEvalError(FormulaErrorCode.VALUE);
  }
  return d;
}

/**
 * Đọc một giá trị ngày (UTC, bỏ giờ): số serial Excel, chuỗi `dd/mm/yyyy` (cách bảng tính lưu)
 * hoặc `yyyy-mm-dd`. Giá trị khác báo `#VALUE!`.
 */
export function toFormulaDate(val: CellScalarValue): Date {
  if (typeof val === "number" && Number.isFinite(val)) {
    return new Date(EXCEL_EPOCH_MS + Math.floor(val) * DAY_MS);
  }
  if (typeof val === "string") {
    const text = val.trim();
    const vn = VN_DATE_RE.exec(text);
    if (vn) return utcDate(+vn[3], +vn[2], +vn[1]);
    const iso = ISO_DATE_RE.exec(text);
    if (iso) return utcDate(+iso[1], +iso[2], +iso[3]);
  }
  throw new FormulaEvalError(FormulaErrorCode.VALUE);
}

/** Số serial Excel của ngày (UTC). */
export function toDateSerial(d: Date): number {
  return Math.round((d.getTime() - EXCEL_EPOCH_MS) / DAY_MS);
}

/** Chuỗi `dd/mm/yyyy`, cùng định dạng hàm TODAY và ô ngày của bảng tính. */
export function formatFormulaDate(d: Date): string {
  return `${pad2(d.getUTCDate())}/${pad2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/** Định dạng ngày theo mẫu kiểu Excel: yyyy, yy, mm, m, dd, d (không phân biệt hoa thường). */
export function formatDatePattern(d: Date, pattern: string): string {
  const tokens: Record<string, string> = {
    yyyy: String(d.getUTCFullYear()),
    yy: String(d.getUTCFullYear()).slice(-2),
    mm: pad2(d.getUTCMonth() + 1),
    m: String(d.getUTCMonth() + 1),
    dd: pad2(d.getUTCDate()),
    d: String(d.getUTCDate()),
  };
  return pattern.replace(/yyyy|yy|mm|m|dd|d/gi, (t) => tokens[t.toLowerCase()]);
}
