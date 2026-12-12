import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Table } from "@tanstack/react-table";
import { TableHead, TableHeader, TableRow } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import {
  TABLE_FOOTER_GLASS_CLASS,
  TABLE_HEADER_GLASS_CLASS,
} from "@/v2/shared/ui/floating-surface";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import type { V2Column } from "../V2StandardTable.type";
import { V2TableHeaderCell } from "./V2StandardTable.header-cell";

export const V2_ROW_ACTIONS_COLUMN_WIDTH = 116;

/** Nền kính dùng chung cho header bảng (mờ nền phía sau khi cuộn) */
export const V2_TABLE_HEADER_GLASS_CLASS = TABLE_HEADER_GLASS_CLASS;

/** Nền kính dùng chung cho footer / hàng tổng bảng */
export const V2_TABLE_FOOTER_GLASS_CLASS = TABLE_FOOTER_GLASS_CLASS;

/** @deprecated Dùng V2_TABLE_HEADER_GLASS_CLASS hoặc V2_TABLE_FOOTER_GLASS_CLASS */
export const V2_GLASS_SURFACE_CLASS = TABLE_HEADER_GLASS_CLASS;

interface HeaderRowsProps<T> {
  table: Table<T>;
  columnsByKey: Map<string, V2Column<T>>;
  state: V2TableState;
  fetchOptionsFor: (column: V2Column<T>) => unknown;
  filters: V2HeaderFilters;
  enableColumnReordering?: boolean;
  onToggleColumn?: (columnKey: string) => void;
  enableColumnVisibility?: boolean;
}

export function V2TableHeaderRows<T>({
  table,
  columnsByKey,
  state,
  fetchOptionsFor,
  filters,
  enableColumnReordering = false,
  onToggleColumn,
  enableColumnVisibility = true,
}: HeaderRowsProps<T>) {
  const visibleColumns = table
    .getVisibleLeafColumns()
    .filter((column) => columnsByKey.has(column.id));
  const sortableKeys = visibleColumns
    .filter((column) => columnsByKey.get(column.id)?.enableReordering !== false)
    .map((column) => column.id);
  const canHideAnyColumn =
    Boolean(onToggleColumn) &&
    enableColumnVisibility !== false &&
    visibleColumns.length > 1;

  return (
    <TableHeader
      className={cn(
        "sticky top-0 z-20 border-b border-border shadow-[0_1px_0_0_var(--border-light)]",
        V2_GLASS_SURFACE_CLASS,
      )}
    >
      <SortableContext
        items={sortableKeys}
        strategy={horizontalListSortingStrategy}
      >
        {table.getHeaderGroups().map((group) => (
          <TableRow
            key={group.id}
            className="h-8 border-0 hover:bg-transparent"
          >
            {group.headers.map((header) => {
              const column = columnsByKey.get(header.column.id);
              const selectionCheckState =
                header.column.id === "__selection"
                  ? table.getIsAllPageRowsSelected()
                    ? true
                    : table.getIsSomePageRowsSelected()
                      ? "indeterminate"
                      : false
                  : undefined;
              return (
                <V2TableHeaderCell
                  key={header.id}
                  header={header}
                  column={column}
                  state={state}
                  hasOptionsSource={
                    column ? Boolean(fetchOptionsFor(column)) : false
                  }
                  filters={filters}
                  enableReordering={enableColumnReordering}
                  selectionCheckState={selectionCheckState}
                  onHideColumn={
                    canHideAnyColumn && column && column.enableHiding !== false
                      ? () => onToggleColumn?.(column.key)
                      : undefined
                  }
                />
              );
            })}
            <TableHead
              aria-hidden
              style={{ minWidth: V2_ROW_ACTIONS_COLUMN_WIDTH }}
              className="sticky top-0 z-20 h-auto border-r border-border bg-transparent p-0"
            />
          </TableRow>
        ))}
      </SortableContext>
    </TableHeader>
  );
}
