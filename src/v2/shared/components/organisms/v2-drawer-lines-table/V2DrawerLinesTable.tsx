import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2DrawerLinesGroupRow } from "./V2DrawerLinesTable.group";
import type {
  V2DrawerLinesColumn,
  V2DrawerLinesTableProps,
} from "./V2DrawerLinesTable.type";

const ALIGN_CLASS: Record<NonNullable<V2DrawerLinesColumn["align"]>, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

interface V2DrawerLinesRowProps<R> {
  row: R;
  index: number;
  columns: V2DrawerLinesColumn[];
  renderCell: V2DrawerLinesTableProps<R>["renderCell"];
  highlighted?: boolean;
}

function V2DrawerLinesRowInner<R>({
  row,
  index,
  columns,
  renderCell,
  highlighted = false,
}: V2DrawerLinesRowProps<R>) {
  return (
    <tr
      data-highlighted={highlighted || undefined}
      className={cn(
        "border-b border-border hover:bg-muted/30",
        highlighted && "bg-primary/10",
      )}
    >
      {columns.map((col) => (
        <td
          key={col.id}
          className={cn(
            "px-1.5 py-1 align-middle",
            col.wrap
              ? "whitespace-normal break-words"
              : "whitespace-nowrap truncate",
            ALIGN_CLASS[col.align ?? "left"],
          )}
        >
          {renderCell(col, row, index)}
        </td>
      ))}
    </tr>
  );
}

const V2DrawerLinesRow = React.memo(
  V2DrawerLinesRowInner,
) as typeof V2DrawerLinesRowInner;

/**
 * Bảng dòng chứng từ dùng trong drawer, theo chuẩn V2 (table-fixed + colgroup).
 * Một vùng cuộn duy nhất: header dính đỉnh, chân bảng dính đáy, không xuống dòng ở header và các ô số.
 */
export function V2DrawerLinesTable<R>({
  ariaLabel,
  columns,
  rows,
  getRowKey,
  renderCell,
  isRowHighlighted,
  getRowGroup,
  footerCells,
  footerLabel,
  footerOffsetCols = 0,
  emptyLabel,
  maxHeight = "60vh",
  fillHeight = false,
  borderless = false,
}: V2DrawerLinesTableProps<R>) {
  const minTableWidth = columns.reduce(
    (sum, col) => sum + (col.grow ? (col.minWidth ?? 120) : (col.width ?? 100)),
    0,
  );

  // Cột đầu tiên có ô tổng: mọi cột trước đó gộp thành một ô nhãn (không có cột nào trước thì bỏ nhãn)
  const footerIds = footerCells ? Object.keys(footerCells) : [];
  const firstFooterIdx = columns.findIndex((col) => footerIds.includes(col.id));
  const hasFooter = firstFooterIdx >= 0;
  const labelSpan = hasFooter ? firstFooterIdx : 0;

  return (
    <div
      className={cn(
        "overflow-auto border-border bg-surface",
        borderless ? "border-t" : "rounded border",
        fillHeight && "flex-1 min-h-0",
      )}
      style={fillHeight ? undefined : { maxHeight }}
    >
      <table
        aria-label={ariaLabel}
        className="w-full border-collapse text-xs"
        style={{ tableLayout: "fixed", minWidth: minTableWidth }}
      >
        <colgroup>
          {columns.map((col) => (
            <col
              key={col.id}
              style={
                col.grow
                  ? col.maxWidth
                    ? { maxWidth: col.maxWidth }
                    : undefined
                  : { width: col.width ?? 100 }
              }
            />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-border bg-muted/95 backdrop-blur">
            {columns.map((col) => (
              <th
                key={col.id}
                title={col.headerTitle ?? undefined}
                className={cn(
                  "whitespace-nowrap truncate px-1.5 py-1 text-[11px] font-semibold text-muted-fg",
                  ALIGN_CLASS[col.align ?? "left"],
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="p-6 text-center text-muted-fg"
              >
                {emptyLabel}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const group = getRowGroup?.(row);
              const startsGroup =
                group &&
                (index === 0 ||
                  getRowGroup?.(rows[index - 1]).key !== group.key);
              return (
                <React.Fragment key={getRowKey(row, index)}>
                  {startsGroup && (
                    <V2DrawerLinesGroupRow
                      group={group}
                      colSpan={columns.length}
                    />
                  )}
                  <V2DrawerLinesRow
                    row={row}
                    index={index}
                    columns={columns}
                    renderCell={renderCell}
                    highlighted={isRowHighlighted?.(row)}
                  />
                </React.Fragment>
              );
            })
          )}
        </tbody>
        {hasFooter && rows.length > 0 && (
          <tfoot className="sticky bottom-0 z-10 border-t border-border bg-muted/95 font-semibold">
            <tr>
              {labelSpan > 0 &&
                Array.from({
                  length: Math.min(footerOffsetCols, labelSpan),
                }).map((_, idx) => <td key={idx} className="px-1.5 py-1" />)}
              {labelSpan > footerOffsetCols && (
                <td
                  colSpan={labelSpan - footerOffsetCols}
                  className="whitespace-nowrap px-1.5 py-1 text-right"
                >
                  {footerLabel}
                </td>
              )}
              {columns.slice(labelSpan).map((col) => (
                <td
                  key={col.id}
                  className={cn(
                    "whitespace-nowrap px-1.5 py-1 tabular-nums",
                    ALIGN_CLASS[col.align ?? "left"],
                  )}
                >
                  {footerCells?.[col.id]}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
