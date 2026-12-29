import { useQueries } from "@tanstack/react-query";
import {
  ColumnValueType,
  V2_ALL_MATCHING_VALUE,
  V2_BLANK_VALUE,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { formatCompositeFilterValue } from "@/v2/shared/utils/v2TableFormat";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2FilterColumn } from "./V2StandardTable.filtercards";

const STALE_TIME_MS = 90_000;

/** Các kiểu cột có giá trị lưu là mã hoặc id, nhãn nằm ở danh sách options */
const CODED_TYPES: ColumnValueType[] = [
  ColumnValueType.TEXT,
  ColumnValueType.SELECT,
  ColumnValueType.STATUS,
];

const labelIn = (options: V2FilterOption[] | undefined, value: string) => {
  const label = options?.find((option) => option.value === value)?.label;
  return label ? formatCompositeFilterValue(label) : undefined;
};

/**
 * Nhãn của giá trị đang lọc để hiện trên dòng ("Nháp" thay cho mã `DRAFT`), kể cả khi dòng chưa mở.
 * Chỉ hỏi options của cột đang chọn đúng một giá trị; không tìm thấy thì trả undefined (hiện giá trị gốc).
 */
export function useV2FilterValueLabels(
  columns: V2FilterColumn[],
  query: V2TableQuery,
  filters: V2HeaderFilters,
): (columnKey: string, value: string) => string | undefined {
  const { labelSource, optionsFor } = filters;
  const pending = columns.flatMap(({ key, filter }) => {
    const values = query.columnFilters[key] ?? [];
    const fetchOptions = labelSource?.fetchOptionsForKey(key);
    return filter &&
      fetchOptions &&
      !filter.formatOptionLabel &&
      CODED_TYPES.includes(filter.valueType) &&
      values.length === 1 &&
      values[0] !== V2_ALL_MATCHING_VALUE &&
      values[0] !== V2_BLANK_VALUE
      ? [{ key, fetchOptions }]
      : [];
  });

  const results = useQueries({
    queries: pending.map(({ key, fetchOptions }) => ({
      queryKey: [`v2-table-option-labels:${labelSource?.tableId}`, key],
      queryFn: () => fetchOptions({ columnKey: key, search: "", pageParam: 1 }),
      staleTime: STALE_TIME_MS,
      retry: false,
    })),
  });

  return (columnKey, value) => {
    const format = columns.find((c) => c.key === columnKey)?.filter
      ?.formatOptionLabel;
    if (format && value !== V2_BLANK_VALUE) return format(value);
    const index = pending.findIndex((item) => item.key === columnKey);
    return (
      labelIn(optionsFor(columnKey)?.options, value) ??
      labelIn(results[index]?.data?.items, value)
    );
  };
}
