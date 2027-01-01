import type * as React from "react";
import type { NormalizedRange } from "@/v2/core/spreadsheet-core";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { sheetHeadClass, sheetRulerClass } from "./SheetGrid.styles";
import { SheetGridHeaderCell } from "./SheetGridHeaderCell";
import { SheetGridLetterRow } from "./SheetGridLetterRow";
import { SheetGridTotalCell } from "./SheetGridTotalCell";
import { SHEET_ROW_HEIGHT } from "./sheetGridMetrics";
import type { SheetGridColumnDrop } from "./useSheetGridColumnDrag";
import type { SheetGridWidths } from "./useSheetGridWidths";

export interface SheetGridHeadProps extends Pick<
  ReconciliationSheetGridProps,
  "columns" | "totals" | "view" | "onViewChange" | "getFilterOptions" | "layout"
> {
  offsets: Record<string, number>;
  lastPinnedKey?: string;
  range: NormalizedRange | null;
  widths: SheetGridWidths;
  drop: SheetGridColumnDrop | null;
}

/** Hàng chữ cột, tên cột rồi tới hàng tổng, dính trên khi cuộn. */
export const SheetGridHead: React.FC<SheetGridHeadProps> = ({
  columns,
  totals = [],
  view,
  onViewChange,
  getFilterOptions,
  layout,
  offsets,
  lastPinnedKey,
  range,
  widths,
  drop,
}) => {
  // Nhãn tổng nằm ở cột chữ đầu tiên đủ rộng, sau cột STT.
  const labelKey = columns.find((c) => c.format === "text" && !c.sum)?.key;
  const cell = (key: string, row: number) => ({
    top: (row + 1) * SHEET_ROW_HEIGHT,
    left: offsets[key],
  });
  const head = (column: SheetGridHeadProps["columns"][number]) =>
    sheetHeadClass(column, column.key in offsets, column.key === lastPinnedKey);
  const blank = (row: number) => (
    <th
      aria-hidden
      style={{ top: (row + 1) * SHEET_ROW_HEIGHT }}
      className={cn(sheetRulerClass(false), "left-0 z-[4]")}
    />
  );
  return (
    <thead>
      <SheetGridLetterRow
        columns={columns}
        offsets={offsets}
        range={range}
        widths={widths}
        drop={drop}
      />
      <tr>
        {blank(0)}
        {columns.map((c) => (
          <th
            key={c.key}
            scope="col"
            aria-sort={
              view.sort?.key !== c.key
                ? undefined
                : view.sort.direction === "asc"
                  ? "ascending"
                  : "descending"
            }
            style={cell(c.key, 0)}
            className={head(c)}
          >
            <SheetGridHeaderCell
              column={c}
              view={view}
              onViewChange={onViewChange}
              getFilterOptions={getFilterOptions}
              onHide={layout && (() => layout.onHide([c.key]))}
            />
          </th>
        ))}
      </tr>
      {totals.map((total, i) => (
        <tr key={total.label}>
          {blank(i + 1)}
          {columns.map((c) => (
            <th key={c.key} style={cell(c.key, i + 1)} className={head(c)}>
              {c.key === labelKey ? (
                <V2Text as="span" variant="body-sm" weight="semibold" truncate>
                  {total.label}
                </V2Text>
              ) : (
                <SheetGridTotalCell column={c} value={total.cells[c.key]} />
              )}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
};
SheetGridHead.displayName = "SheetGridHead";
