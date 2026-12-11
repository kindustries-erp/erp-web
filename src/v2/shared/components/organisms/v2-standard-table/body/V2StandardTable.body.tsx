import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import type { Row, Table } from "@tanstack/react-table";
import { V2TableRowHoverActions } from "@/v2/shared/components/molecules/v2-table-row-actions";
import { hasRowActions } from "@/v2/shared/components/molecules/v2-table-row-actions";
import { TableBody, TableCell, TableRow } from "@/v2/shared/ui";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2_ROW_ACTIONS_COLUMN_WIDTH } from "../header/V2StandardTable.header";
import { V2TableSkeletonRows } from "../skeleton";
import { V2TableExpandedRow } from "./V2StandardTable.expanded-row";
import type { V2Column } from "../V2StandardTable.type";

const ALIGN_CLASS: Record<TableColumnAlign, string> = {
  [TableColumnAlign.LEFT]: "text-left",
  [TableColumnAlign.CENTER]: "text-center",
  [TableColumnAlign.RIGHT]: "text-right tabular-nums",
};

interface RowProps<T> {
  row: Row<T>;
  /** Đổi khi thứ tự/ẩn hiện cột thay đổi để row memo vẫn render lại đúng */
  layoutKey: string;
  isSelected: boolean;
  isExpanded?: boolean;
  rowClassName?: string;
  isMenuOpen: boolean;
  columnsByKey: Map<string, V2Column<T>>;
  rowActions?: (row: T) => V2RowActionGroup[];
  onRowDoubleClick?: (row: T) => void;
  selectOnRowClick?: boolean;
  onRowContextMenu: (event: React.MouseEvent, rowKey: string) => void;
}

/** Phần tử tương tác trong dòng: click/double-click trên đó không kích hoạt hành động của cả dòng */
export const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, label, [role='button'], [role='checkbox']";

function V2TableRowInner<T>({
  row,
  isSelected,
  isExpanded,
  rowClassName,
  isMenuOpen,
  columnsByKey,
  rowActions,
  onRowDoubleClick,
  selectOnRowClick,
  onRowContextMenu,
}: RowProps<T>) {
  const groups = React.useMemo(
    () => rowActions?.(row.original) ?? [],
    [rowActions, row.original],
  );
  const hasActions = hasRowActions(groups);
  const clickTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const clearPendingClick = React.useCallback(() => {
    if (clickTimerRef.current !== null) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearPendingClick, [clearPendingClick]);

  const handleClick = selectOnRowClick
    ? (event: React.MouseEvent<HTMLTableRowElement>) => {
        const target = event.target as HTMLElement;
        if (target.closest(INTERACTIVE_SELECTOR)) return;
        if (window.getSelection()?.toString()) return;
        if (!onRowDoubleClick) {
          row.toggleSelected();
          return;
        }
        // Khi có double-click, trì hoãn toggle để hủy nếu người dùng bấm click thứ 2 mở drawer.
        clearPendingClick();
        if (event.detail >= 2) return;
        clickTimerRef.current = setTimeout(() => {
          clickTimerRef.current = null;
          row.toggleSelected();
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
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "group h-[38px] border-b border-[color:var(--border-light)] hover:bg-surface-hover data-[state=selected]:bg-muted data-[expanded=true]:bg-[color:color-mix(in_srgb,var(--primary)_5%,transparent)] data-[context-menu-active=true]:bg-[color:color-mix(in_srgb,var(--primary)_5%,transparent)]",
        (onRowDoubleClick || selectOnRowClick) && "cursor-pointer",
        rowClassName,
      )}
    >
      {row.getVisibleCells().map((cell) => {
        const column = columnsByKey.get(cell.column.id);
        const isUtilityCell =
          cell.column.id === "__expand" || cell.column.id === "__selection";
        return (
          <TableCell
            key={cell.id}
            style={{ width: cell.column.getSize() }}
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

const V2TableRow = React.memo(V2TableRowInner) as typeof V2TableRowInner;

export interface V2TableBodyRowsProps<T> {
  table: Table<T>;
  layoutKey: string;
  columnsByKey: Map<string, V2Column<T>>;
  colSpan: number;
  loading: boolean;
  emptyLabel: string;
  loadingLabel: string;
  menuRowKey: string | null;
  rowActions?: (row: T) => V2RowActionGroup[];
  onRowDoubleClick?: (row: T) => void;
  selectOnRowClick?: boolean;
  getRowClassName?: (row: T, index: number) => string | undefined;
  onRowContextMenu: (event: React.MouseEvent, rowKey: string) => void;
  expandedKeys?: Set<string>;
  renderExpandedRow?: (row: T, index: number) => React.ReactNode;
}

export function V2TableBodyRows<T>({
  table,
  layoutKey,
  columnsByKey,
  colSpan,
  loading,
  emptyLabel,
  loadingLabel,
  menuRowKey,
  rowActions,
  onRowDoubleClick,
  selectOnRowClick,
  getRowClassName,
  onRowContextMenu,
  expandedKeys,
  renderExpandedRow,
}: V2TableBodyRowsProps<T>) {
  const rows = table.getRowModel().rows;

  if (rows.length === 0 && loading) {
    return (
      <TableBody aria-busy="true">
        <V2TableSkeletonRows table={table} loadingLabel={loadingLabel} />
      </TableBody>
    );
  }

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow className="hover:bg-transparent">
          <TableCell
            colSpan={colSpan}
            className="h-24 text-center text-xs text-muted-fg"
          >
            {emptyLabel}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <TableBody className={cn(loading && "pointer-events-none opacity-60")}>
      {rows.map((row, index) => {
        const isExpanded = Boolean(
          expandedKeys?.has(row.id) && renderExpandedRow,
        );
        return (
          <React.Fragment key={row.id}>
            <V2TableRow
              row={row}
              layoutKey={layoutKey}
              isSelected={row.getIsSelected()}
              isExpanded={isExpanded}
              rowClassName={getRowClassName?.(row.original, index + 1)}
              isMenuOpen={menuRowKey === row.id}
              columnsByKey={columnsByKey}
              rowActions={rowActions}
              onRowDoubleClick={onRowDoubleClick}
              selectOnRowClick={selectOnRowClick}
              onRowContextMenu={onRowContextMenu}
            />
            {isExpanded && renderExpandedRow && (
              <V2TableExpandedRow colSpan={colSpan}>
                {renderExpandedRow(row.original, index + 1)}
              </V2TableExpandedRow>
            )}
          </React.Fragment>
        );
      })}
    </TableBody>
  );
}
