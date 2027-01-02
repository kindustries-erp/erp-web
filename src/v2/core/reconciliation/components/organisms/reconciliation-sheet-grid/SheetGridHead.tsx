import type * as React from "react";
import { Pencil } from "lucide-react";
import type { NormalizedRange } from "@/v2/core/spreadsheet-core";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { SheetZoneBand } from "../../../domain/rules/sheetLayout.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { sheetHeadClass, sheetRulerClass } from "./SheetGrid.styles";
import { SheetGridHeaderCell } from "./SheetGridHeaderCell";
import { SheetGridLetterRow } from "./SheetGridLetterRow";
import { SheetGridTotalCell } from "./SheetGridTotalCell";
import { SheetGridZoneRow } from "./SheetGridZoneRow";
import { ROW_NUMBER_WIDTH, SHEET_ROW_HEIGHT } from "./sheetGridMetrics";
import type { SheetGridColumnDrop } from "./useSheetGridColumnDrag";
import type { SheetGridWidths } from "./useSheetGridWidths";

export interface SheetGridHeadProps extends Pick<
  ReconciliationSheetGridProps,
  | "columns"
  | "totals"
  | "formulas"
  | "view"
  | "onViewChange"
  | "getFilterOptions"
  | "layout"
> {
  offsets: Record<string, number>;
  lastPinnedKey?: string;
  range: NormalizedRange | null;
  widths: SheetGridWidths;
  drop: SheetGridColumnDrop | null;
  /** Trống: sheet chỉ xem, không chia khu vực. */
  bands: SheetZoneBand[];
}

/** Hàng chữ cột, tên cột rồi tới hàng tổng, dính trên khi cuộn. */
export const SheetGridHead: React.FC<SheetGridHeadProps> = ({
  columns,
  totals = [],
  formulas,
  view,
  onViewChange,
  getFilterOptions,
  layout,
  offsets,
  lastPinnedKey,
  range,
  widths,
  drop,
  bands,
}) => {
  // Nhãn tổng nằm ở cột chữ đầu tiên đủ rộng, sau cột STT.
  const labelKey = columns.find((c) => c.format === "text" && !c.sum)?.key;
  const above = bands.length ? 1 : 0;
  const topOf = (row: number) => (row + 1 + above) * SHEET_ROW_HEIGHT;
  const cell = (key: string, row: number) => ({
    top: topOf(row),
    left: offsets[key],
  });
  const head = (column: SheetGridHeadProps["columns"][number]) =>
    sheetHeadClass(column, column.key in offsets, column.key === lastPinnedKey);
  const blank = (row: number) => (
    <th
      aria-hidden
      style={{ top: topOf(row) }}
      className={cn(sheetRulerClass(false), "left-0 z-[4]")}
    />
  );
  return (
    <thead>
      {above > 0 && (
        <SheetGridZoneRow
          bands={bands}
          offsets={offsets}
          pinnedWidth={columns.reduce(
            (sum, c) => (c.key in offsets ? sum + c.width : sum),
            ROW_NUMBER_WIDTH,
          )}
        />
      )}
      <SheetGridLetterRow
        columns={columns}
        offsets={offsets}
        range={range}
        widths={widths}
        drop={drop}
        top={above * SHEET_ROW_HEIGHT}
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
            title={c.hint}
            style={cell(c.key, 0)}
            className={head(c)}
          >
            <div className="flex items-center gap-1">
              {c.tone === "fill" && (
                <Pencil aria-hidden className="h-3 w-3 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <SheetGridHeaderCell
                  column={c}
                  view={view}
                  onViewChange={onViewChange}
                  getFilterOptions={getFilterOptions}
                  onHide={layout && (() => layout.onHide([c.key]))}
                />
              </div>
            </div>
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
                <SheetGridTotalCell
                  column={c}
                  value={total.cells[c.key]}
                  formulaOf={formulas?.total}
                />
              )}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
};
SheetGridHead.displayName = "SheetGridHead";
