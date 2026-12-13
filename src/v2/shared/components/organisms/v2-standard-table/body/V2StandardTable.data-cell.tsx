import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import type { Cell } from "@tanstack/react-table";
import { TableCell } from "@/v2/shared/ui";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import type { V2Column } from "../V2StandardTable.type";

export const ALIGN_CLASS: Record<TableColumnAlign, string> = {
  [TableColumnAlign.LEFT]: "text-left",
  [TableColumnAlign.CENTER]: "text-center",
  [TableColumnAlign.RIGHT]: "text-right tabular-nums",
};

export interface V2TableDataCellProps<T> {
  cell: Cell<T, unknown>;
  column?: V2Column<T>;
  isUtilityCell: boolean;
  rowOriginal: T;
  rowIndex: number;
  layoutKey: string;
  size: number;
  isExpanded?: boolean;
}

function V2TableDataCellInner<T>({
  cell,
  column,
  isUtilityCell,
  size,
}: V2TableDataCellProps<T>) {
  return (
    <TableCell
      style={{ width: size }}
      className={cn(
        "border-r border-border py-1 text-xs",
        isUtilityCell ? "px-1 text-center" : "truncate px-2",
        column?.align && ALIGN_CLASS[column.align],
        column?.className,
      )}
    >
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </TableCell>
  );
}

/** Ô dữ liệu được memo theo giá trị dòng + layout, không re-render khi `isSelected` thay đổi */
export const V2TableDataCell = React.memo(
  V2TableDataCellInner,
  (prev, next) =>
    prev.cell.column.id === next.cell.column.id &&
    prev.column === next.column &&
    prev.isUtilityCell === next.isUtilityCell &&
    prev.rowOriginal === next.rowOriginal &&
    prev.rowIndex === next.rowIndex &&
    prev.layoutKey === next.layoutKey &&
    prev.size === next.size &&
    prev.isExpanded === next.isExpanded,
) as typeof V2TableDataCellInner;
