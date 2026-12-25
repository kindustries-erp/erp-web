import * as React from "react";
import {
  colIndexToLetters,
  formatCellAddress,
  type EvaluatedCell,
  type SpreadsheetSheet,
} from "../../../model";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import { DEFAULT_COL_WIDTH } from "./SpreadsheetGrid.hook";
import type { HeaderDropIndicator } from "./useSpreadsheetHeaderDrag";

interface NormRange {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

export interface SpreadsheetGridHeaderRowProps {
  sheet: SpreadsheetSheet;
  range: NormRange;
  /** Vạch báo chỗ thả khi kéo cột. */
  drop?: HeaderDropIndicator | null;
  /** Nhấn chuột trên chữ cột: chọn cả cột hoặc bắt đầu kéo khối cột đã chọn. */
  onHeaderMouseDown?: (col: number, e: React.MouseEvent) => void;
  onStartResize: (col: number, clientX: number) => void;
  /** Double-click tay kéo: tự giãn cột vừa nội dung. */
  onAutoFit?: (col: number) => void;
  /** Cột ẩn tay: không vẽ; cột kề sau khối ẩn có dấu, double-click để hiện lại. */
  hiddenCols?: Set<number>;
  onUnhideAt?: (hiddenCol: number) => void;
  /** `left` (px) của từng cột cố định, xem `frozenColOffsets`. */
  frozenLefts?: number[];
  evalMap?: Record<string, EvaluatedCell>;
}

/** Hàng tiêu đề cột A, B, C… (sticky): chọn/kéo cột, tay kéo đổi độ rộng. */
export const SpreadsheetGridHeaderRow: React.FC<
  SpreadsheetGridHeaderRowProps
> = ({
  sheet,
  range,
  drop,
  onHeaderMouseDown,
  onStartResize,
  onAutoFit,
  hiddenCols,
  onUnhideAt,
  frozenLefts = [],
  evalMap,
}) => {
  const wholeCols = range.minRow === 0 && range.maxRow === sheet.rowCount - 1;
  const colDrop = drop?.axis === "col" ? drop.at : null;
  return (
    <thead className="sticky top-0 z-20 bg-muted">
      <tr>
        <th className="sticky left-0 z-30 h-7 w-11 min-w-[44px] border-b border-r border-border bg-muted text-center text-[11px] font-medium text-muted-foreground" />
        {Array.from({ length: sheet.colCount }, (_, col) => {
          if (hiddenCols?.has(col)) return null;
          const width = sheet.colWidths?.[String(col)] ?? DEFAULT_COL_WIDTH;
          const afterHidden = Boolean(hiddenCols?.has(col - 1));
          const isColSelected = col >= range.minCol && col <= range.maxCol;
          const row0HasTopBorder = Boolean(
            evalMap?.[formatCellAddress(0, col)]?.style?.border?.top,
          );
          return (
            <th
              key={col}
              data-col-header={col}
              onMouseDown={(e) => onHeaderMouseDown?.(col, e)}
              onDoubleClick={() => afterHidden && onUnhideAt?.(col - 1)}
              data-hidden-before={afterHidden || undefined}
              style={{
                width,
                minWidth: width,
                maxWidth: width,
                ...(frozenLefts[col] !== undefined
                  ? { position: "sticky", left: frozenLefts[col], zIndex: 25 }
                  : {}),
              }}
              className={cn(
                "relative h-7 select-none border-r border-border text-center text-[11px] font-semibold",
                !row0HasTopBorder && "border-b",
                isColSelected
                  ? TONE.headerActive
                  : "bg-muted text-muted-foreground",
                isColSelected && wholeCols && "cursor-grab",
                afterHidden && TONE.hiddenColMark,
                colDrop === col && TONE.dropColBefore,
                colDrop === col + 1 &&
                  col === sheet.colCount - 1 &&
                  TONE.dropColAfter,
              )}
              data-drop-before={colDrop === col || undefined}
            >
              {colIndexToLetters(col)}
              <div
                onMouseDown={(e) => {
                  e.stopPropagation();
                  onStartResize(col, e.clientX);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onAutoFit?.(col);
                }}
                className={cn(
                  "absolute right-0 top-0 h-full w-1.5 cursor-col-resize",
                  TONE.resizeHover,
                )}
              />
            </th>
          );
        })}
      </tr>
    </thead>
  );
};
