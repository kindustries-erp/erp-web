import type { V2ColumnHeaderFilterProps } from "@/v2/shared/components/molecules/v2-column-header-filter";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { V2ColumnFilterSpec } from "../V2StandardTable.type";

type WithFilter = { filter?: V2ColumnFilterSpec } | undefined;

/** Khóa lọc phụ của cột (ô chọn nhóm `linkedSelect`); gỡ lọc cột thì gỡ luôn các khóa này. */
export const linkedFilterKeys = (column: WithFilter): string[] =>
  column?.filter?.linkedSelect ? [column.filter.linkedSelect.filterKey] : [];

/** Nhãn các nhóm đang chọn ở khóa phụ của cột (ghép bằng dấu phẩy), để hiện trên chip lọc. */
export const linkedFilterLabel = (
  column: WithFilter,
  query: Pick<V2TableQuery, "columnFilters">,
): string | null => {
  const linked = column?.filter?.linkedSelect;
  const values = linked ? (query.columnFilters[linked.filterKey] ?? []) : [];
  if (!linked || !values.length) return null;
  return values
    .map((v) => linked.options.find((o) => o.value === v)?.label ?? v)
    .join(", ");
};

/** Props ô chọn nhóm cho popover/card lọc của một cột. */
export const linkedFilterProps = (
  spec: V2ColumnFilterSpec | undefined,
  query: Pick<V2TableQuery, "columnFilters">,
  setColumnFilter: (key: string, values: string[]) => void,
): Pick<
  V2ColumnHeaderFilterProps,
  "linkedSelect" | "linkedSelected" | "onLinkedChange"
> => {
  const linked = spec?.linkedSelect;
  if (!linked) return {};
  return {
    linkedSelect: linked,
    linkedSelected: query.columnFilters[linked.filterKey] ?? [],
    onLinkedChange: (values) => setColumnFilter(linked.filterKey, values),
  };
};
