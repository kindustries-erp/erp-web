import type { V2ColumnHeaderFilterPanelProps } from "@/v2/shared/components/molecules/v2-column-header-filter/V2ColumnHeaderFilter.type";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import type { V2ColumnFilterSpec } from "../V2StandardTable.type";
import { linkedFilterKeys, linkedFilterProps } from "../utils/v2LinkedFilter";
import type { V2FilterColumn } from "./V2StandardTable.filtercards";

/** Điều kiện và thao tác lọc; dùng cho bảng, bản nháp trong drawer và hàng bộ lọc ghim */
export type V2ColumnFilterState = Pick<
  V2TableState,
  | "query"
  | "getSort"
  | "setSort"
  | "setColumnFilter"
  | "setColumnSearch"
  | "setColumnOperator"
  | "setDateRange"
  | "clearColumn"
>;

/** Nối một cột với state của bảng thành props cho `V2ColumnHeaderFilterPanel`. */
export function buildColumnPanelProps(
  column: V2FilterColumn,
  spec: V2ColumnFilterSpec,
  state: V2ColumnFilterState,
  filters: V2HeaderFilters,
): Omit<V2ColumnHeaderFilterPanelProps, "isActive" | "onClose"> {
  const { query } = state;
  const { key } = column;
  return {
    columnKey: key,
    label: column.label,
    valueType: spec.valueType,
    sort: state.getSort(key),
    onSortChange: (direction) => state.setSort(key, direction),
    selected: query.columnFilters[key] ?? [],
    onSelectedChange: (values) => state.setColumnFilter(key, values),
    search: query.columnSearch[key] ?? "",
    onSearchChange: (text) => state.setColumnSearch(key, text),
    operator: query.columnOperators[key],
    onOperatorChange: (filter) => state.setColumnOperator(key, filter),
    dateRange: query.dateRanges[key],
    onDateRangeChange: (range) => state.setDateRange(key, range),
    onClear: () => state.clearColumn(key, ...linkedFilterKeys(column)),
    optionsState: filters.optionsFor(key),
    onOptionsSearchChange: filters.onOptionsSearchChange,
    formatOptionLabel: spec.formatOptionLabel,
    quickPresets: spec.quickPresets,
    monthOnly: spec.monthOnly,
    ...linkedFilterProps(spec, query, state.setColumnFilter),
    align: column.align,
  };
}
