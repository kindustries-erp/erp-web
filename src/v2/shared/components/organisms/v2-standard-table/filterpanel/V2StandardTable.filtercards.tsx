import * as React from "react";
import { V2ColumnHeaderFilterPanel } from "@/v2/shared/components/molecules/v2-column-header-filter/V2ColumnHeaderFilter.panel";
import { V2FilterCard } from "@/v2/shared/components/molecules/v2-filter-card";
import type {
  TableSortState,
  V2DateRange,
  V2OperatorFilter,
} from "@/v2/shared/types/v2-table";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import type { V2Column } from "../V2StandardTable.type";
import { linkedFilterKeys, linkedFilterProps } from "../utils/v2LinkedFilter";

/** Phần của cột dùng để dựng card lọc; không phụ thuộc kiểu dòng `T` nên dùng được cả trong dialog */
export type V2FilterColumn = Pick<
  V2Column<unknown>,
  "key" | "label" | "filter" | "align"
>;

export interface V2TableFilterCardsProps {
  /** Cột hiển thị trong danh sách (đã lọc theo khả năng lọc và ô tìm cột) */
  columns: V2FilterColumn[];
  /** Điều kiện và thao tác lọc; dùng cho cả bảng và bản nháp trong dialog */
  state: Pick<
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
  filters: V2HeaderFilters;
  /** Cột đang có điều kiện (để đánh dấu active) */
  activeKeys: Set<string>;
  expandedKey: string | null;
  onExpandedChange: (key: string, open: boolean) => void;
}

/** Props lọc của một cột, dùng chung cho card (hộp thoại) và dòng (drawer) */
export const columnFilterProps = (
  column: V2FilterColumn,
  spec: NonNullable<V2FilterColumn["filter"]>,
  { state, filters }: Pick<V2TableFilterCardsProps, "state" | "filters">,
) => {
  const { key } = column;
  const { query } = state;
  return {
    columnKey: key,
    label: column.label,
    valueType: spec.valueType,
    sort: state.getSort(key),
    onSortChange: (direction: TableSortState) => state.setSort(key, direction),
    selected: query.columnFilters[key] ?? [],
    onSelectedChange: (values: string[]) => state.setColumnFilter(key, values),
    search: query.columnSearch[key] ?? "",
    onSearchChange: (text: string) => state.setColumnSearch(key, text),
    operator: query.columnOperators[key],
    onOperatorChange: (f: V2OperatorFilter | null) =>
      state.setColumnOperator(key, f),
    dateRange: query.dateRanges[key],
    onDateRangeChange: (range: V2DateRange | null) =>
      state.setDateRange(key, range),
    onClear: () => state.clearColumn(key, ...linkedFilterKeys(column)),
    optionsState: filters.optionsFor(key),
    onOptionsSearchChange: filters.onOptionsSearchChange,
    formatOptionLabel: spec.formatOptionLabel,
    quickPresets: spec.quickPresets,
    ...linkedFilterProps(spec, query, state.setColumnFilter),
    align: column.align,
  };
};

/** Danh sách card lọc theo cột trong hộp thoại bộ lọc */
export function V2TableFilterCards({
  columns,
  state,
  filters,
  activeKeys,
  expandedKey,
  onExpandedChange,
}: V2TableFilterCardsProps) {
  return (
    <>
      {columns.map((column) => {
        const spec = column.filter;
        if (!spec) return null;
        const key = column.key;
        return (
          <V2FilterCard
            key={key}
            columnKey={key}
            title={column.label}
            valueType={spec.valueType}
            active={activeKeys.has(key)}
            open={expandedKey === key}
            onOpenChange={(open) => onExpandedChange(key, open)}
          >
            <V2ColumnHeaderFilterPanel
              {...columnFilterProps(column, spec, { state, filters })}
              isActive={activeKeys.has(key)}
              onClose={() => onExpandedChange(key, false)}
            />
          </V2FilterCard>
        );
      })}
    </>
  );
}
