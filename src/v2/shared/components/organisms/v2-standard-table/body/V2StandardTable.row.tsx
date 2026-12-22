import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import type { Row } from "@tanstack/react-table";
import {
  V2TableRowHoverActions,
  hasRowActions,
} from "@/v2/shared/components/molecules/v2-table-row-actions";
import { TableCell, TableRow } from "@/v2/shared/ui";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2_ROW_ACTIONS_COLUMN_WIDTH } from "../header/V2StandardTable.header";
import { ALIGN_CLASS, V2TableDataCell } from "./V2StandardTable.data-cell";
import type { V2Column } from "../V2StandardTable.type";

/** Phần tử tương tác trong dòng: click/double-click trên đó không kích hoạt hành động của cả dòng */
export const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, label, [role='button'], [role='checkbox']";

const ROW_DRAG_THRESHOLD_PX = 4;

interface MouseDownInfo {
  x: number;
  y: number;
  hadSelection: boolean;
}

export interface V2TableRowProps<T> {
  row: Row<T>;
  /** Đổi khi thứ tự/ẩn hiện cột thay đổi để row memo vẫn render lại đúng */
  layoutKey: string;
  isSelected: boolean;
  isExpanded?: boolean;
  rowClassName?: string;
  isMenuOpen: boolean;
  columnsByKey: Map<string, V2Column<T>>;
  rowActions?: (row: T) => V2RowActionGroup[];
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  selectOnRowClick?: boolean;
  onToggleRowSelect?: (
    rowKey: string,
    checked: boolean,
    shiftKey: boolean,
  ) => void;
  onRowContextMenu: (event: React.MouseEvent, rowKey: string) => void;
}

function V2TableRowInner<T>({
  row,
  layoutKey,
  isSelected,
  isExpanded,
  rowClassName,
  isMenuOpen,
  columnsByKey,
  rowActions,
  onRowClick,
  onRowDoubleClick,
  selectOnRowClick,
  onToggleRowSelect,
  onRowContextMenu,
}: V2TableRowProps<T>) {
  const groups = React.useMemo(
    () => rowActions?.(row.original) ?? [],
    [rowActions, row.original],
  );
  const hasActions = hasRowActions(groups);
  const clickTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const mouseDownInfoRef = React.useRef<MouseDownInfo | null>(null);

  const clearPendingClick = React.useCallback(() => {
    if (clickTimerRef.current !== null) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearPendingClick, [clearPendingClick]);

  const toggleCurrentRow = (shiftKey: boolean) => {
    if (onToggleRowSelect) {
      onToggleRowSelect(row.id, !isSelected, shiftKey);
      return;
    }
    row.toggleSelected();
  };

  const handleMouseDown =
    selectOnRowClick || onRowClick
      ? (event: React.MouseEvent<HTMLTableRowElement>) => {
          mouseDownInfoRef.current = {
            x: event.clientX,
            y: event.clientY,
            hadSelection: Boolean(window.getSelection()?.toString()),
          };
          if (selectOnRowClick && event.shiftKey) {
            const target = event.target as HTMLElement;
            if (!target.closest(INTERACTIVE_SELECTOR)) {
              event.preventDefault();
            }
          }
        }
      : undefined;

  const handleClick =
    selectOnRowClick || onRowClick
      ? (event: React.MouseEvent<HTMLTableRowElement>) => {
          const downInfo = mouseDownInfoRef.current;
          mouseDownInfoRef.current = null;
          const target = event.target as HTMLElement;
          if (target.closest(INTERACTIVE_SELECTOR)) return;
          if (window.getSelection()?.toString()) return;
          if (downInfo?.hadSelection) return;
          if (
            downInfo &&
            Math.hypot(event.clientX - downInfo.x, event.clientY - downInfo.y) >
              ROW_DRAG_THRESHOLD_PX
          ) {
            return;
          }
          if (!selectOnRowClick && onRowClick) {
            onRowClick(row.original);
            return;
          }
          if (event.shiftKey) {
            clearPendingClick();
            window.getSelection()?.removeAllRanges();
            toggleCurrentRow(true);
            return;
          }
          if (!onRowDoubleClick) {
            toggleCurrentRow(false);
            return;
          }
          // Khi có double-click, trì hoãn toggle để hủy nếu người dùng bấm click thứ 2 mở drawer.
          clearPendingClick();
          if (event.detail >= 2) return;
          clickTimerRef.current = setTimeout(() => {
            clickTimerRef.current = null;
            toggleCurrentRow(false);
          }, 200);
        }
      : undefined;

  const handleDoubleClick = onRowDoubleClick
    ? (event: React.MouseEvent<HTMLTableRowElement>) => {
        clearPendingClick();
        const target = event.target as HTMLElement;
        if (target.closest(INTERACTIVE_SELECTOR)) return;
        onRowDoubleClick(row.original);
      }
    : undefined;

  return (
    <TableRow
      data-state={isSelected ? "selected" : undefined}
      data-expanded={isExpanded ? "true" : undefined}
      data-context-menu-active={isMenuOpen ? "true" : undefined}
      onContextMenu={
        hasActions ? (event) => onRowContextMenu(event, row.id) : undefined
      }
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "group h-[38px] border-b border-[color:var(--border-light)] hover:bg-surface-hover data-[state=selected]:bg-muted data-[expanded=true]:bg-[color:color-mix(in_srgb,var(--primary)_5%,transparent)] data-[context-menu-active=true]:bg-[color:color-mix(in_srgb,var(--primary)_5%,transparent)]",
        (onRowClick || onRowDoubleClick || selectOnRowClick) &&
          "cursor-pointer",
        rowClassName,
      )}
    >
      {row.getVisibleCells().map((cell) => {
        const column = columnsByKey.get(cell.column.id);
        const isSelectionCell = cell.column.id === "__selection";
        const isExpandCell = cell.column.id === "__expand";
        const size = cell.column.getSize();
        if (isSelectionCell) {
          return (
            <TableCell
              key={cell.id}
              style={{ width: size }}
              className={cn(
                "border-r border-border px-1 py-1 text-center text-xs",
                column?.align && ALIGN_CLASS[column.align],
                column?.className,
              )}
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          );
        }
        return (
          <V2TableDataCell
            key={cell.id}
            cell={cell}
            column={column}
            isUtilityCell={isExpandCell}
            rowOriginal={row.original}
            rowIndex={row.index}
            layoutKey={layoutKey}
            size={size}
            isExpanded={isExpandCell ? isExpanded : undefined}
          />
        );
      })}
      <TableCell
        style={{ minWidth: V2_ROW_ACTIONS_COLUMN_WIDTH }}
        className="pointer-events-none sticky right-0 z-20 border-none bg-transparent p-0"
      >
        {hasActions && <V2TableRowHoverActions groups={groups} />}
      </TableCell>
    </TableRow>
  );
}

/**
 * So sánh theo giá trị thực tế của dòng thay vì reference `row` của TanStack Table,
 * vì TanStack tạo mới object `Row<T>` cho mọi dòng mỗi khi `rowSelection` thay đổi.
 */
function areV2TableRowPropsEqual<T>(
  prev: V2TableRowProps<T>,
  next: V2TableRowProps<T>,
): boolean {
  return (
    prev.row.id === next.row.id &&
    prev.row.original === next.row.original &&
    prev.row.index === next.row.index &&
    prev.layoutKey === next.layoutKey &&
    prev.isSelected === next.isSelected &&
    prev.isExpanded === next.isExpanded &&
    prev.rowClassName === next.rowClassName &&
    prev.isMenuOpen === next.isMenuOpen &&
    prev.columnsByKey === next.columnsByKey &&
    prev.rowActions === next.rowActions &&
    prev.onRowClick === next.onRowClick &&
    prev.onRowDoubleClick === next.onRowDoubleClick &&
    prev.selectOnRowClick === next.selectOnRowClick &&
    prev.onToggleRowSelect === next.onToggleRowSelect &&
    prev.onRowContextMenu === next.onRowContextMenu
  );
}

export const V2TableRow = React.memo(
  V2TableRowInner,
  areV2TableRowPropsEqual,
) as typeof V2TableRowInner;
