import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import type { Cell } from "@tanstack/react-table";
import {
  AppTooltip,
  findEllipsizedText,
  useEllipsisTooltip,
} from "@/v2/shared/components/atoms/v2-tooltip";
import { TableCell } from "@/v2/shared/ui";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import type { V2Column } from "../V2StandardTable.type";

const HOVER_TOOLTIP_DELAY_MS = 350;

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
  const ellipsis = useEllipsisTooltip<HTMLTableCellElement>({
    ignoreNested: true,
  });
  const [tooltipMounted, setTooltipMounted] = React.useState(false);
  const hoverTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const clearHoverTimer = React.useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearHoverTimer, [clearHoverTimer]);

  const handleRevealTooltip = React.useCallback(() => {
    if (isUtilityCell || tooltipMounted) return;
    if (findEllipsizedText(ellipsis.targetRef.current, true)) {
      setTooltipMounted(true);
      ellipsis.onOpenChange(true);
    }
  }, [isUtilityCell, tooltipMounted, ellipsis]);

  const handleMouseEnter = React.useCallback(() => {
    if (isUtilityCell || tooltipMounted) return;
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      handleRevealTooltip();
    }, HOVER_TOOLTIP_DELAY_MS);
  }, [isUtilityCell, tooltipMounted, clearHoverTimer, handleRevealTooltip]);

  const cellNode = (
    <TableCell
      ref={isUtilityCell ? undefined : ellipsis.targetRef}
      style={{ width: size }}
      onMouseEnter={
        isUtilityCell || tooltipMounted ? undefined : handleMouseEnter
      }
      onMouseLeave={
        isUtilityCell || tooltipMounted ? undefined : clearHoverTimer
      }
      onFocus={
        isUtilityCell || tooltipMounted ? undefined : handleRevealTooltip
      }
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

  if (isUtilityCell || !tooltipMounted) {
    return cellNode;
  }

  return (
    <AppTooltip
      content={ellipsis.truncatedText ?? "\u200b"}
      side="bottom"
      open={ellipsis.open}
      onOpenChange={ellipsis.onOpenChange}
    >
      {cellNode}
    </AppTooltip>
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
