import { filterClientItems } from "@/v2/shared/components";
import {
  ColumnValueType,
  V2_BLANK_VALUE,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  SheetGridColumn,
  SheetGridFilter,
  SheetGridFilters,
  SheetGridRow,
  SheetGridValue,
  SheetGridViewState,
} from "../types/sheetGrid.types";

const VALUE_TYPES: Record<SheetGridColumn["format"], ColumnValueType> = {
  money: ColumnValueType.NUMBER,
  int: ColumnValueType.NUMBER,
  percent: ColumnValueType.NUMBER,
  date: ColumnValueType.DATE,
  text: ColumnValueType.TEXT,
};
export const sheetValueType = (column: SheetGridColumn) =>
  VALUE_TYPES[column.format];

/** Giá trị đem lọc; phần trăm theo số người dùng thấy (8, không phải 0,08). */
const filterValue = (
  value: SheetGridValue | undefined,
  { format }: SheetGridColumn,
) =>
  format === "percent" && typeof value === "number"
    ? Math.round(value * 1000) / 10
    : (value ?? "");

const isEmptyFilter = (f: SheetGridFilter) =>
  !f.values?.length &&
  !f.search?.trim() &&
  !f.operator &&
  !f.dateRange?.from &&
  !f.dateRange?.to;

/** Đổi điều kiện của một cột; không còn phần nào thì bỏ hẳn cột khỏi bộ lọc. */
export function withSheetFilter(
  view: SheetGridViewState,
  key: string,
  filter: SheetGridFilter | null,
): SheetGridViewState {
  const rest = { ...view.filters };
  delete rest[key];
  return {
    ...view,
    filters:
      filter && !isEmptyFilter(filter) ? { ...rest, [key]: filter } : rest,
  };
}

/** Bộ lọc theo dạng truy vấn của bảng V2, để dùng chung phép so khớp và chip. */
export function toFilterQuery(filters: SheetGridFilters): V2TableQuery {
  const query: V2TableQuery = {
    page: 1,
    pageSize: 0,
    sorts: [],
    columnFilters: {},
    columnSearch: {},
    columnOperators: {},
    dateRanges: {},
  };
  for (const [key, f] of Object.entries(filters)) {
    if (f.values?.length) query.columnFilters[key] = f.values;
    if (f.search?.trim()) query.columnSearch[key] = f.search;
    if (f.operator) query.columnOperators[key] = f.operator;
    if (f.dateRange) query.dateRanges[key] = f.dateRange;
  }
  return query;
}

export const matchSheetFilters = <Row extends SheetGridRow>(
  rows: Row[],
  columns: SheetGridColumn[],
  filters: SheetGridFilters,
): Row[] =>
  filterClientItems(
    rows,
    columns.map((column) => ({
      key: column.key,
      valueType: sheetValueType(column),
      getValue: (row: Row) => filterValue(row.cells[column.key], column),
    })),
    toFilterQuery(filters),
  );

/** Các giá trị của cột trong `rows` để tích chọn: số tăng dần, chữ theo bảng chữ cái, ô trống cuối. */
export function sheetFilterOptions(
  rows: SheetGridRow[],
  column: SheetGridColumn,
  /** Giá trị đang tích luôn có trong danh sách để bỏ tích được. */
  selected: string[] = [],
): V2FilterOption[] {
  const values = new Set(
    rows.map((r) => String(filterValue(r.cells[column.key], column))),
  );
  for (const v of selected) values.add(v === V2_BLANK_VALUE ? "" : v);
  const blank = values.delete("");
  const numeric = sheetValueType(column) === ColumnValueType.NUMBER;
  const sorted = [...values].sort((a, b) =>
    numeric
      ? Number(a) - Number(b)
      : a.localeCompare(b, "vi", { numeric: true }),
  );
  return [...sorted, ...(blank ? [V2_BLANK_VALUE] : [])].map((value) => ({
    value,
    label: value,
  }));
}

/** Lọc theo đúng giá trị của một ô. */
export function filterOfValue(
  column: SheetGridColumn,
  value: SheetGridValue | undefined,
): SheetGridFilter {
  const own = String(filterValue(value, column));
  if (!own) return { values: [V2_BLANK_VALUE] };
  return sheetValueType(column) === ColumnValueType.DATE
    ? { dateRange: { from: own, to: own } }
    : { values: [own] };
}
