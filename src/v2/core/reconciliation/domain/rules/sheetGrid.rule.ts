import { evaluateArithmetic } from "@/v2/core/spreadsheet-core";
import { parseFlexibleNumber } from "@/v2/shared/utils/v2NumberParse";
import { normalizeSearchText } from "@/v2/shared/utils/v2SearchNormalize";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  SheetGridColumn,
  SheetGridEditor,
  SheetGridFormat,
  SheetGridOption,
  SheetGridRow,
  SheetGridValue,
  SheetGridViewState,
} from "../types/sheetGrid.types";
import { matchSheetFilters } from "./sheetFilter.rule";

export const EMPTY_SHEET_VIEW: SheetGridViewState = { sort: null, filters: {} };

const isBlank = (value: unknown) =>
  value === null || value === undefined || value === "";

export function formatSheetCell(
  value: SheetGridValue | undefined,
  format: SheetGridFormat,
): string {
  if (isBlank(value)) return "";
  if (format === "date") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
    return match ? `${match[3]}/${match[2]}/${match[1]}` : String(value);
  }
  if (typeof value !== "number") return String(value);
  if (format === "percent") {
    return `${formatNumber(Math.round(value * 1000) / 10)}%`;
  }
  return formatNumber(value);
}

/** Nhãn của một giá trị trong danh sách lọc. */
export function formatFilterValue(
  value: string,
  { format }: SheetGridColumn,
): string {
  if (format === "percent") return `${formatNumber(Number(value))}%`;
  const numeric = format === "money" || format === "int";
  return formatSheetCell(numeric ? Number(value) : value, format);
}

const digits = (value: string) => value.replace(/[.,\s]/g, "");
/** Có chứa, không phân biệt dấu và hoa thường; số tiền gõ có hay không dấu chấm đều ra. */
const contains = (haystack: string, needle: string) =>
  normalizeSearchText(haystack).includes(normalizeSearchText(needle)) ||
  (/^\d[\d.,\s]*$/.test(needle) && digits(haystack).includes(digits(needle)));

export const compareSheetValues = (a: SheetGridValue, b: SheetGridValue) =>
  typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b), "vi", { numeric: true });

/** Tìm, lọc cột rồi sắp xếp. Ô trống luôn nằm cuối. */
export function applySheetView<Row extends SheetGridRow>(
  rows: Row[],
  columns: SheetGridColumn[],
  view: SheetGridViewState,
  query = "",
  /** Hàng luôn giữ lại dù không khớp (vừa điền). */
  keep: (row: Row) => boolean = () => false,
): Row[] {
  const shown = (row: Row, column: SheetGridColumn) =>
    formatSheetCell(row.cells[column.key], column.format);
  const matched = new Set(matchSheetFilters(rows, columns, view.filters));
  const needle = query.trim();
  const kept = rows.filter(
    (row) =>
      keep(row) ||
      (matched.has(row) &&
        (!needle || columns.some((c) => contains(shown(row, c), needle)))),
  );
  const { sort } = view;
  if (!sort) return kept;
  const sign = sort.direction === "asc" ? 1 : -1;
  return [...kept].sort((a, b) => {
    const [x, y] = [a.cells[sort.key], b.cells[sort.key]];
    if (isBlank(x) || isBlank(y))
      return Number(isBlank(x)) - Number(isBlank(y));
    return sign * compareSheetValues(x, y);
  });
}

/** Mới nhất trước; cùng ngày thì mã lớn trước. Xếp trước khi tách hàng để các hàng của một chứng từ vẫn liền nhau. */
export const newestFirst = <T>(
  items: readonly T[],
  dateOf: (item: T) => unknown,
  codeOf: (item: T) => unknown,
): T[] => {
  const text = (value: unknown) => String(value ?? "");
  return [...items].sort(
    (a, b) =>
      text(dateOf(b)).localeCompare(text(dateOf(a))) ||
      text(codeOf(b)).localeCompare(text(codeOf(a)), "vi", { numeric: true }),
  );
};

export const sumSheetRows = (
  rows: SheetGridRow[],
  columns: SheetGridColumn[],
): Record<string, number> =>
  Object.fromEntries(
    columns
      .filter((c) => c.sum)
      .map((c) => [
        c.key,
        rows.reduce((sum, r) => sum + (Number(r.cells[c.key]) || 0), 0),
      ]),
  );

export const filterSheetOptions = (
  options: SheetGridOption[],
  query: string,
) =>
  query.trim()
    ? options.filter((o) =>
        contains(
          [o.label, o.description, o.detail, o.search].join(" "),
          query.trim(),
        ),
      )
    : options;

/** Hàng cần vẽ theo vị trí cuộn, thêm vài hàng đệm hai đầu. */
export function sheetWindow(
  scrollTop: number,
  height: number,
  rowHeight: number,
  count: number,
  overscan = 10,
) {
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    count,
    Math.ceil((scrollTop + height) / rowHeight) + overscan,
  );
  return { start: Math.min(start, end), end };
}

/**
 * Khoảng cách từ mép trái của từng cột ghim; `start`: bề rộng cột số dòng đứng trước. Cột làm phần ghim rộng hơn
 * `limit` thì thôi ghim từ cột đó.
 */
export function pinnedOffsets(
  columns: SheetGridColumn[],
  start = 0,
  limit = Infinity,
) {
  const offsets: Record<string, number> = {};
  let left = start;
  for (const c of columns) {
    if (!c.pinned || left + c.width > limit) break;
    offsets[c.key] = left;
    left += c.width;
  }
  return offsets;
}

/** Bảng chép từ Excel: mỗi dòng một hàng, cột cách bằng tab. */
export const parsePastedCells = (text: string): string[][] =>
  text
    .replace(/\r\n?/g, "\n")
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => line.split("\t"));

function parseDate(text: string): string | undefined {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  const local = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const parts = iso
    ? [iso[1], iso[2], iso[3]]
    : local && [local[3], local[2], local[1]];
  if (!parts) return undefined;
  const value = `${parts[0]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? value
    : undefined;
}

/** Chữ dán vào thành giá trị của ô; `undefined` là không nhận được. */
export function coerceSheetValue(
  editor: SheetGridEditor,
  raw: string,
): SheetGridValue | undefined {
  const text = raw.trim();
  if (!text) return null;
  if (editor.type === "date") return parseDate(text);
  if (editor.type === "money") {
    // `=1200000+300000`: giữ kết quả, không giữ công thức.
    const value = text.startsWith("=")
      ? evaluateArithmetic(text)
      : parseFlexibleNumber(text.replace(/\s*(đ|₫|vnd)$/i, ""));
    return value === null || value < 0 ? undefined : Math.round(value);
  }
  if (editor.type === "select") {
    return editor.options.find((o) =>
      [o.value, o.label, ...(o.aliases ?? [])].some(
        (v) => v.toLowerCase() === text.toLowerCase(),
      ),
    )?.value;
  }
  return text;
}
