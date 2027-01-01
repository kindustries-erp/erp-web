import type * as React from "react";
import {
  colIndexToLetters,
  SPREADSHEET_TONE as TONE,
  type NormalizedRange,
} from "@/v2/core/spreadsheet-core";
import { cn } from "@/v2/shared/utils/cn";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { sheetRulerClass } from "./SheetGrid.styles";
import type { SheetGridWidths } from "./useSheetGridWidths";

export interface SheetGridLetterRowProps {
  columns: SheetGridColumn[];
  offsets: Record<string, number>;
  range: NormalizedRange | null;
  widths: SheetGridWidths;
}

/** Hàng A, B, C: bấm chọn cả cột, kéo mép đổi độ rộng, bấm đúp mép để vừa nội dung. */
export const SheetGridLetterRow: React.FC<SheetGridLetterRowProps> = ({
  columns,
  offsets,
  range,
  widths,
}) => {
  const k = useReconciliationText();
  return (
    <tr>
      <th
        data-sheet-corner="true"
        title={k("sheetGrid.selectAll")}
        className={cn(sheetRulerClass(false), "left-0 top-0 z-[5]")}
      />
      {columns.map(({ key, position }, col) => (
        <th
          key={key}
          data-col-header={col}
          style={{ left: offsets[key] }}
          className={cn(
            sheetRulerClass(
              range !== null && col >= range.minCol && col <= range.maxCol,
            ),
            "top-0",
            key in offsets ? "z-[4]" : "z-[3]",
          )}
        >
          {colIndexToLetters(position ?? col)}
          <div
            aria-hidden
            data-col-resize={key}
            onMouseDown={(event) => {
              event.stopPropagation();
              event.preventDefault();
              widths.startResize(key, event.clientX);
            }}
            onDoubleClick={(event) => {
              event.stopPropagation();
              widths.autoFit(key);
            }}
            className={cn(
              "absolute right-0 top-0 h-full w-1.5 cursor-col-resize",
              TONE.resizeHover,
            )}
          />
        </th>
      ))}
    </tr>
  );
};
SheetGridLetterRow.displayName = "SheetGridLetterRow";
