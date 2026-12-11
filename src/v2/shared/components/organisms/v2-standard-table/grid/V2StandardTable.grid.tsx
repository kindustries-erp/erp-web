import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { Table } from "@tanstack/react-table";
import {
  V2TableBodyRows,
  type V2TableBodyRowsProps,
} from "../body/V2StandardTable.body";
import {
  V2TableHeaderRows,
  V2_ROW_ACTIONS_COLUMN_WIDTH,
} from "../header/V2StandardTable.header";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import { V2TableSummary } from "../summary/V2StandardTable.summary.row";
import type { V2ColumnSummaryValues } from "../summary/V2StandardTable.summary";
import { reorderColumnKeys } from "../utils/v2ColumnPreferences";
import type { V2Column } from "../V2StandardTable.type";

interface V2TableGridProps<T> extends Omit<
  V2TableBodyRowsProps<T>,
  "colSpan" | "table" | "columnsByKey"
> {
  table: Table<T>;
  columnsByKey: Map<string, V2Column<T>>;
  state: V2TableState;
  fetchOptionsFor: (column: V2Column<T>) => unknown;
  filters: V2HeaderFilters;
  orderedKeys?: string[];
  onReorderColumns?: (keys: string[]) => void;
  onToggleColumn?: (columnKey: string) => void;
  enableColumnVisibility?: boolean;
  /** Có thì hiện hàng tổng cuối bảng (chỉ desktop truyền vào) */
  summary?: {
    values: Record<string, V2ColumnSummaryValues>;
    page: number;
    totalPages: number;
    totalRows?: number;
    pageSize?: number;
  };
}

/** Phần `<table>` thuần: colgroup + header + body, dùng chung cho desktop */
export function V2TableGrid<T>({
  table,
  columnsByKey,
  state,
  fetchOptionsFor,
  filters,
  orderedKeys,
  onReorderColumns,
  onToggleColumn,
  enableColumnVisibility = true,
  summary,
  ...bodyProps
}: V2TableGridProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const canReorderColumns = Boolean(onReorderColumns && orderedKeys?.length);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || !orderedKeys || !onReorderColumns || active.id === over.id) {
      return;
    }
    const nextOrder = reorderColumnKeys(
      orderedKeys,
      String(active.id),
      String(over.id),
    );
    if (nextOrder !== orderedKeys) {
      onReorderColumns(nextOrder);
    }
  };

  const tableElement = (
    <table
      className="w-full table-fixed border-collapse border-spacing-0 text-xs"
      style={{ minWidth: table.getTotalSize() + V2_ROW_ACTIONS_COLUMN_WIDTH }}
    >
      <colgroup>
        {table.getVisibleLeafColumns().map((column) => (
          <col key={column.id} style={{ width: column.getSize() }} />
        ))}
        <col />
      </colgroup>
      <V2TableHeaderRows
        table={table}
        columnsByKey={columnsByKey}
        state={state}
        fetchOptionsFor={fetchOptionsFor}
        filters={filters}
        enableColumnReordering={canReorderColumns}
        onToggleColumn={onToggleColumn}
        enableColumnVisibility={enableColumnVisibility}
      />
      <V2TableBodyRows
        table={table}
        columnsByKey={columnsByKey}
        colSpan={table.getVisibleLeafColumns().length + 1}
        {...bodyProps}
      />
      {summary && (
        <V2TableSummary
          table={table}
          columnsByKey={columnsByKey}
          values={summary.values}
          page={summary.page}
          totalPages={summary.totalPages}
          totalRows={summary.totalRows}
          pageSize={summary.pageSize}
        />
      )}
    </table>
  );

  if (!canReorderColumns) return tableElement;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      {tableElement}
    </DndContext>
  );
}
