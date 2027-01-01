import { SpreadsheetPivotDateGroup } from "../../domain/enums/pivot.enum";
import { SpreadsheetCellFormat } from "../../domain/enums/spreadsheet.enum";
import { SPREADSHEET_PIVOT_MAX_KEY_LENGTH } from "../../domain/spreadsheet.constants";
import type { EvaluatedCell } from "../../domain/types/spreadsheet.types";
import { formatFormulaDate, toFormulaDate } from "../formula-date.helper";

/** Khóa nhóm của một ô. `key` không phân biệt hoa thường, như SUMIFS. */
export interface PivotKey {
  key: string;
  label: string;
  /** Số thì xếp theo số, ngày theo thời gian; chữ dùng `label`. */
  order: number | null;
  isNumber: boolean;
}

const BLANK: PivotKey = { key: "", label: "", order: null, isNumber: false };
const DATE_TEXT_RE = /^(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{1,2}-\d{1,2})/;
const collator = new Intl.Collator("vi", { numeric: true });

export const isBlankCell = (cell: EvaluatedCell | undefined) =>
  !cell || cell.value === null || cell.value === "";

/** Ngày của ô, hoặc null khi ô không phải ngày. */
export function pivotDateOf(cell: EvaluatedCell | undefined): Date | null {
  if (!cell || cell.error) return null;
  const { value, style } = cell;
  const looksLikeDate =
    typeof value === "string"
      ? DATE_TEXT_RE.test(value.trim())
      : typeof value === "number" &&
        style?.format === SpreadsheetCellFormat.DATE;
  if (!looksLikeDate) return null;
  try {
    return toFormulaDate(value);
  } catch {
    return null;
  }
}

function dateKey(date: Date, group: SpreadsheetPivotDateGroup): PivotKey {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const quarter = Math.ceil(month / 3);
  const [label, order] = {
    [SpreadsheetPivotDateGroup.DAY]: [formatFormulaDate(date), date.getTime()],
    [SpreadsheetPivotDateGroup.MONTH]: [
      `${String(month).padStart(2, "0")}/${year}`,
      Date.UTC(year, month - 1),
    ],
    [SpreadsheetPivotDateGroup.QUARTER]: [
      `Q${quarter}/${year}`,
      Date.UTC(year, quarter * 3 - 3),
    ],
    [SpreadsheetPivotDateGroup.YEAR]: [String(year), Date.UTC(year, 0)],
  }[group] as [string, number];
  return { key: label.toLowerCase(), label, order, isNumber: false };
}

export function pivotKeyOf(
  cell: EvaluatedCell | undefined,
  dateGroup?: SpreadsheetPivotDateGroup,
): PivotKey {
  if (!cell || isBlankCell(cell)) return BLANK;
  const date = pivotDateOf(cell);
  if (date) return dateKey(date, dateGroup ?? SpreadsheetPivotDateGroup.DAY);
  const isNumber = typeof cell.value === "number";
  const text = isNumber ? String(cell.value) : cell.display;
  const label = text.slice(0, SPREADSHEET_PIVOT_MAX_KEY_LENGTH);
  return {
    key: label.toLowerCase(),
    label,
    order: isNumber ? Number(cell.value) : null,
    isNumber,
  };
}

/** Số và ngày trước, rồi chữ theo tiếng Việt, ô trống cuối cùng. */
export function comparePivotKeys(a: PivotKey, b: PivotKey): number {
  if ((a.key === "") !== (b.key === "")) return a.key === "" ? 1 : -1;
  if (a.order !== null && b.order !== null) return a.order - b.order;
  if (a.order !== null || b.order !== null) return a.order !== null ? -1 : 1;
  return collator.compare(a.label, b.label);
}

/** Tên của một nhóm hoặc một cột lồng nhau, dùng làm khóa và để lưu nhóm thu gọn. */
export const pivotPathKey = (keys: string[]) => JSON.stringify(keys);
