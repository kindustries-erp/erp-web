import { SpreadsheetCellFormat } from "../domain/enums/spreadsheet.enum";
import type { CellFormatType } from "../domain/types/spreadsheet.types";

export interface ParsedSmartInput {
  raw: string;
  isNumeric: boolean;
  numericValue?: number;
  suggestedFormat?: CellFormatType;
}

const CURRENCY_SUFFIX_RE = /(?:đ|vnđ|vnd|₫|\$|€)/gi;

/**
 * Nhận dạng số thông minh khi nhập liệu hoặc copy/paste:
 * - Dạng thường: `1234`, `-1234.56`, `1234,56`
 * - Phân cách nghìn & thập phân kiểu VN (`1.234.567,89`) hoặc US (`1,234,567.89`)
 * - Phân cách nghìn bằng khoảng trắng (`1 234 567,89`)
 * - Một dấu `.` hoặc `,` theo sau đúng 3 chữ số (`1.234`, `1,234`, phần nguyên khác 0) -> phân cách nghìn
 * - Số âm ngoặc kế toán `(1.234,56)` -> `-1234.56`
 * - Phần trăm `12,5%` / `12.5%` -> `0.125` + format `percent`
 * - Tiền tệ `150.000đ` -> `150000` + format `currency_vnd`
 * - Giữ nguyên text nếu bắt đầu bằng `'` hoặc mã/SĐT bắt đầu bằng `0` (`0912345678`)
 */
export function parseSmartNumber(input: string): ParsedSmartInput {
  if (input === "") return { raw: "", isNumeric: false };
  if (input.startsWith("=") || input.startsWith("'")) {
    return { raw: input, isNumeric: false };
  }

  const trimmed = input.trim();
  if (!trimmed) return { raw: input, isNumeric: false };

  // Preserve leading-zero codes / phone numbers like "0912345678" or "00123"
  if (/^0\d+$/.test(trimmed)) {
    return { raw: input, isNumeric: false };
  }

  let working = trimmed;
  let isPercent = false;
  let isVndCurrency = false;

  if (working.endsWith("%")) {
    isPercent = true;
    working = working.slice(0, -1).trim();
  }

  if (/(?:đ|vnđ|vnd|₫)/i.test(working)) {
    isVndCurrency = true;
  }
  working = working.replace(CURRENCY_SUFFIX_RE, "").trim();

  let negative = false;
  if (/^\(.*\)$/.test(working)) {
    negative = true;
    working = working.slice(1, -1).trim();
  }
  if (working.startsWith("-")) {
    negative = !negative;
    working = working.slice(1).trim();
  } else if (working.startsWith("+")) {
    working = working.slice(1).trim();
  }

  // Space as thousand separator: "1 234 567" or "1 234 567,89"
  if (/^\d{1,3}(?: \d{3})+(?:[.,]\d+)?$/.test(working)) {
    working = working.replace(/ /g, "");
  } else if (/\s/.test(working)) {
    return { raw: input, isNumeric: false };
  }

  if (!/^[\d.,]+$/.test(working) || !/\d/.test(working)) {
    return { raw: input, isNumeric: false };
  }

  const lastDot = working.lastIndexOf(".");
  const lastComma = working.lastIndexOf(",");
  let normalized = working;

  if (lastDot >= 0 && lastComma >= 0) {
    const decimalSep = lastDot > lastComma ? "." : ",";
    const thousandSep = decimalSep === "." ? "," : ".";
    const [intPart, decPart] = working.split(decimalSep);
    if (
      !intPart ||
      decPart === undefined ||
      working.split(decimalSep).length > 2
    ) {
      return { raw: input, isNumeric: false };
    }
    const groups = intPart.split(thousandSep);
    if (groups.slice(1).some((g) => g.length !== 3)) {
      return { raw: input, isNumeric: false };
    }
    normalized = `${groups.join("")}.${decPart}`;
  } else if (lastDot >= 0 || lastComma >= 0) {
    const sep = lastDot >= 0 ? "." : ",";
    const parts = working.split(sep);
    const isThousands =
      parts.length > 2 ||
      (parts.length === 2 &&
        parts[1].length === 3 &&
        parts[0].length > 0 &&
        parts[0] !== "0");
    if (isThousands) {
      if (parts.slice(1).some((p) => p.length !== 3)) {
        return { raw: input, isNumeric: false };
      }
      normalized = parts.join("");
    } else if (parts.length === 2) {
      normalized = `${parts[0] || "0"}.${parts[1]}`;
    } else {
      return { raw: input, isNumeric: false };
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return { raw: input, isNumeric: false };
  }

  let value = negative ? -parsed : parsed;
  if (Object.is(value, -0)) value = 0;

  if (isPercent) {
    value = Number((value / 100).toPrecision(15));
  }

  return {
    raw: String(value),
    isNumeric: true,
    numericValue: value,
    suggestedFormat: isPercent
      ? SpreadsheetCellFormat.PERCENT
      : isVndCurrency
        ? SpreadsheetCellFormat.CURRENCY_VND
        : undefined,
  };
}
