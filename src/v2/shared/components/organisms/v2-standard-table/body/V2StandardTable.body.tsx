import * as React from "react";
import type { Table } from "@tanstack/react-table";
import type { V2LeadInfoItem } from "@/v2/shared/components/molecules/v2-table-row-lead-info";
import { TableBody, TableCell, TableRow } from "@/v2/shared/ui";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2TableSkeletonRows } from "../skeleton";
import { V2TableExpandedRow } from "./V2StandardTable.expanded-row";
import { INTERACTIVE_SELECTOR, V2TableRow } from "./V2StandardTable.row";
import type { V2Column } from "../V2StandardTable.type";

export { INTERACTIVE_SELECTOR };

export interface V2TableBodyRowsProps<T> {
  table: Table<T>;
  layoutKey: string;
  columnsByKey: Map<string, V2Column<T>>;
  colSpan: number;
  loading: boolean;
  emptyLabel: string;
  /** Nội dung thay `emptyLabel` khi bảng 0 dòng; luôn nằm giữa phần đang nhìn thấy của bảng */
  emptyContent?: React.ReactNode;
  loadingLabel: string;
  menuRowKey: string | null;
  rowActions?: (row: T) => V2RowActionGroup[];
  /** Thông tin trong khối nổi bên trái; mảng phải giữ nguyên tham chiếu giữa các lần render */
  leadInfo?: V2LeadInfoItem<T>[];
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  selectOnRowClick?: boolean;
  onToggleRowSelect?: (
    rowKey: string,
    checked: boolean,
    shiftKey: boolean,
  ) => void;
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
  emptyContent,
  loadingLabel,
  menuRowKey,
  rowActions,
  leadInfo,
  onRowClick,
  onRowDoubleClick,
  selectOnRowClick,
  onToggleRowSelect,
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
            className={cn(
              "h-24 text-center text-xs text-muted-fg",
              emptyContent && "p-0",
            )}
          >
            {emptyContent ? (
              <div className="sticky left-0 w-[100cqw] max-w-full">
                {emptyContent}
              </div>
            ) : (
              emptyLabel
            )}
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
              leadInfo={leadInfo}
              onRowClick={onRowClick}
              onRowDoubleClick={onRowDoubleClick}
              selectOnRowClick={selectOnRowClick}
              onToggleRowSelect={onToggleRowSelect}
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
