import { TableSortState } from "@/v2/shared/types/v2-table";
import type {
  V2DateRange,
  V2OperatorFilter,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { getDefaultPageSize, normalizePageSize } from "./v2TableFormat";
import { decodeV2ListRecord, encodeV2ListRecord } from "./v2TableUrlCodec";
import { updateV2SearchParams } from "./v2Url";

const paramKey = (prefix: string | undefined, name: string) =>
  prefix ? `${prefix}.${name}` : name;

const isEmptyRecord = (record: object) => Object.keys(record).length === 0;

/** Link và bộ lọc đã lưu trước đây ghi JSON */
const parseJsonRecord = (raw: string): Record<string, unknown> => {
  try {
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
};

/** Đọc một tham số bộ lọc: JSON cũ (bắt đầu bằng `{`) hoặc dạng gọn, qua `fromList` */
const parseRecord = <V>(
  raw: string | null,
  isValid: (value: unknown) => value is V,
  fromList: (values: string[]) => V,
): Record<string, V> => {
  if (!raw) return {};
  const entries = raw.startsWith("{")
    ? Object.entries(parseJsonRecord(raw))
    : Object.entries(decodeV2ListRecord(raw)).map(
        ([key, values]) => [key, fromList(values)] as const,
      );
  return Object.fromEntries(
    entries.filter((entry): entry is [string, V] => isValid(entry[1])),
  );
};

const encodeRecord = <V>(
  record: Record<string, V>,
  toList: (value: V) => string[],
): string =>
  encodeV2ListRecord(
    Object.fromEntries(
      Object.entries(record).map(([key, value]) => [key, toList(value)]),
    ),
  );

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isString = (value: unknown): value is string => typeof value === "string";

const isOperatorFilter = (value: unknown): value is V2OperatorFilter =>
  typeof value === "object" &&
  value !== null &&
  isString((value as V2OperatorFilter).operator) &&
  isString((value as V2OperatorFilter).value);

const isDateRange = (value: unknown): value is V2DateRange =>
  typeof value === "object" && value !== null;

const operatorToList = ({ operator, value, valueTo }: V2OperatorFilter) =>
  valueTo === undefined ? [operator, value] : [operator, value, valueTo];

const operatorFromList = ([operator, value, valueTo]: string[]) =>
  ({
    operator,
    value,
    ...(valueTo === undefined ? {} : { valueTo }),
  }) as V2OperatorFilter;

const dateRangeFromList = ([from, to]: string[]): V2DateRange => ({
  ...(from ? { from } : {}),
  ...(to ? { to } : {}),
});

/** Ghi query bảng vào `params`. Giá trị mặc định/rỗng thì xóa khóa để URL gọn */
export const writeV2TableQuery = (
  params: URLSearchParams,
  query: V2TableQuery,
  prefix?: string,
): void => {
  const put = (name: string, value: string | undefined) => {
    const key = paramKey(prefix, name);
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, value);
  };
  put("page", query.page > 1 ? String(query.page) : undefined);
  put(
    "size",
    query.pageSize !== getDefaultPageSize()
      ? String(query.pageSize)
      : undefined,
  );
  put(
    "sort",
    query.sorts
      .map(
        (sort) =>
          `${sort.direction === TableSortState.DESC ? "-" : ""}${sort.columnKey}`,
      )
      .join(","),
  );
  put("q", query.search);
  put(
    "cf",
    encodeRecord(query.columnFilters, (values) => values),
  );
  put(
    "cs",
    encodeRecord(query.columnSearch, (text) => [text]),
  );
  put("co", encodeRecord(query.columnOperators, operatorToList));
  put(
    "dr",
    encodeRecord(query.dateRanges, ({ from, to }) => [from ?? "", to ?? ""]),
  );
};

/** Đọc query bảng từ `params`. Giá trị hỏng bị bỏ qua, chỉ trả về những trường hợp lệ */
export const parseV2TableQuery = (
  params: URLSearchParams,
  prefix?: string,
): Partial<V2TableQuery> => {
  const get = (name: string) => params.get(paramKey(prefix, name));
  const result: Partial<V2TableQuery> = {};

  const page = Number.parseInt(get("page") ?? "", 10);
  if (page >= 1) result.page = page;

  const size = Number.parseInt(get("size") ?? "", 10);
  if (size > 0) result.pageSize = normalizePageSize(size);

  const sort = get("sort");
  if (sort) {
    result.sorts = sort
      .split(",")
      .filter(Boolean)
      .map((token) =>
        token.startsWith("-")
          ? {
              columnKey: token.slice(1),
              direction: TableSortState.DESC as const,
            }
          : { columnKey: token, direction: TableSortState.ASC as const },
      );
  }

  const search = get("q");
  if (search) result.search = search;

  const filters = parseRecord(get("cf"), isStringArray, (values) => values);
  if (!isEmptyRecord(filters)) result.columnFilters = filters;
  const texts = parseRecord(get("cs"), isString, ([text]) => text);
  if (!isEmptyRecord(texts)) result.columnSearch = texts;
  const operators = parseRecord(get("co"), isOperatorFilter, operatorFromList);
  if (!isEmptyRecord(operators)) result.columnOperators = operators;
  const ranges = parseRecord(get("dr"), isDateRange, dateRangeFromList);
  if (!isEmptyRecord(ranges)) result.dateRanges = ranges;

  return result;
};

/** Xóa mọi khóa của một tiền tố (một bảng hoặc một tab) khỏi `params` */
export const clearV2TablePrefix = (
  params: URLSearchParams,
  prefix: string,
): void => {
  const owned = `${prefix}.`;
  [...params.keys()]
    .filter((key) => key.startsWith(owned))
    .forEach((key) => params.delete(key));
};

/** Xóa query của một bảng trên URL, dùng cùng `resetKey` của tab để đưa bảng về trạng thái ban đầu */
export const resetV2TableUrl = (prefix: string): void =>
  updateV2SearchParams((params) => clearV2TablePrefix(params, prefix));
