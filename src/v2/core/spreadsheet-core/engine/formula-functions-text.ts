import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import { formatDatePattern, toFormulaDate } from "./formula-date.helper";
import {
  FormulaEvalError,
  requireScalar,
  toNumber,
  toText,
  type FormulaFn,
} from "./formula-values.helper";

const NUMBER_TOKEN_RE = /[#0][#0,.]*%?/;
const DATE_PATTERN_RE = /^[dmy\s/.\-:]+$/i;

/** TEXT(số, "#,##0.00"), TEXT(số, "0%"), kèm chữ trước/sau; phân tách theo vi-VN như ô số. */
function formatNumberPattern(value: number, pattern: string): string {
  const match = NUMBER_TOKEN_RE.exec(pattern);
  if (!match) return pattern;
  const token = match[0];
  const percent = token.endsWith("%");
  const decimalPart = token.split(".")[1]?.replace("%", "") ?? "";
  const formatted = new Intl.NumberFormat("vi-VN", {
    useGrouping: token.includes(","),
    minimumFractionDigits: (decimalPart.match(/0/g) ?? []).length,
    maximumFractionDigits: decimalPart.length,
  }).format(percent ? value * 100 : value);
  const strip = (s: string) => s.replace(/"/g, "");
  return `${strip(pattern.slice(0, match.index))}${formatted}${percent ? "%" : ""}${strip(pattern.slice(match.index + token.length))}`;
}

export const TEXT_FUNCTIONS: Record<string, FormulaFn> = {
  TEXT: (args) => {
    const value = requireScalar(args[0]);
    const pattern = toText(requireScalar(args[1]));
    if (DATE_PATTERN_RE.test(pattern) && /[dy]/i.test(pattern)) {
      return formatDatePattern(toFormulaDate(value), pattern);
    }
    return formatNumberPattern(toNumber(value), pattern);
  },

  SUBSTITUTE: (args) => {
    const text = toText(requireScalar(args[0]));
    const oldText = toText(requireScalar(args[1]));
    const newText = toText(requireScalar(args[2]));
    if (oldText === "") return text;
    if (!args[3]) return text.split(oldText).join(newText);
    const instance = Math.trunc(toNumber(requireScalar(args[3])));
    if (instance < 1) throw new FormulaEvalError(FormulaErrorCode.VALUE);
    let from = -1;
    for (let n = 0; n < instance; n += 1) {
      from = text.indexOf(oldText, from + 1);
      if (from < 0) return text;
    }
    return text.slice(0, from) + newText + text.slice(from + oldText.length);
  },

  /** FIND phân biệt hoa thường, vị trí tính từ 1; không thấy báo #VALUE! như Excel. */
  FIND: (args) => {
    const needle = toText(requireScalar(args[0]));
    const haystack = toText(requireScalar(args[1]));
    const start = args[2] ? Math.trunc(toNumber(requireScalar(args[2]))) : 1;
    if (start < 1 || start > haystack.length + 1) {
      throw new FormulaEvalError(FormulaErrorCode.VALUE);
    }
    const pos = haystack.indexOf(needle, start - 1);
    if (pos < 0) throw new FormulaEvalError(FormulaErrorCode.VALUE);
    return pos + 1;
  },
};
