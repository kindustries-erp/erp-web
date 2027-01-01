import * as React from "react";
import {
  formatCellAddress,
  SpreadsheetCellAlign,
  type EvaluatedCell,
  type SpreadsheetEditMode,
  type SpreadsheetSheet,
} from "../../../model";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import { SpreadsheetCellEditor } from "./SpreadsheetCellEditor";
import { SpreadsheetGridCellContent } from "./SpreadsheetGridCellContent";
import { gridCellPropsEqual } from "./gridCellEqual.helper";
import { buildGridCellStyle } from "./spreadsheetCellStyle.helper";

export interface SpreadsheetGridCellProps {
  row: number;
  col: number;
  /** Ô gộp: số dòng/cột đang hiện mà ô phủ. */
  rowSpan?: number;
  colSpan?: number;
  width: number;
  /** Cột cố định: vị trí `left` (px) khi sticky; undefined nếu không cố định. */
  stickyLeft?: number;
  sheet: SpreadsheetSheet;
  evalCell?: EvaluatedCell;
  note?: string;
  /** Ô thuộc vùng quét nhiều ô: tô nền nhạt. */
  isSelected: boolean;
  /** Viền mép vùng quét (box-shadow inset), xem `rangeCellDecor`. */
  rangeShadow?: string;
  isActive: boolean;
  isEditing: boolean;
  /** Chế độ phím khi vừa mở sửa ô (gõ thẳng: ENTER; double-click/F2: EDIT). */
  editMode?: SpreadsheetEditMode;
  /** Ô góc dưới phải của vùng chọn: hiện ô vuông kéo fill. */
  showFillHandle?: boolean;
  onFillHandleMouseDown?: (e: React.MouseEvent) => void;
  editingValue: string;
  caretPos?: number;
  highlightColor?: string;
  showFilterButton: boolean;
  /** Nhường viền lưới mặc định khi ô kề phải/dưới có border tùy chỉnh (tránh đè trong border-collapse). */
  suppressRightGridBorder?: boolean;
  suppressBottomGridBorder?: boolean;
  evalMap: Record<string, EvaluatedCell>;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onDoubleClick: () => void;
  /** Nhãn nhóm pivot: đang thu gọn hay mở; undefined là ô thường. */
  groupCollapsed?: boolean;
  onToggleGroup?: () => void;
  onChangeEditingValue: (val: string) => void;
  onCaretChange?: (pos: number) => void;
  onCommitEdit: (dRow?: number, dCol?: number, fillSelection?: boolean) => void;
  onCancelEdit: () => void;
  onApplyFilter: (col: number, values: string[] | null) => void;
  onSort: (col: number, dir: "asc" | "desc") => void;
}

export const SpreadsheetGridCell: React.FC<SpreadsheetGridCellProps> =
  React.memo(
    ({
      row,
      col,
      rowSpan,
      colSpan,
      width,
      stickyLeft,
      sheet,
      evalCell,
      note,
      isSelected,
      rangeShadow,
      isActive,
      isEditing,
      editMode,
      showFillHandle,
      onFillHandleMouseDown,
      editingValue,
      caretPos,
      highlightColor,
      showFilterButton,
      suppressRightGridBorder,
      suppressBottomGridBorder,
      evalMap,
      onMouseDown,
      onMouseEnter,
      onDoubleClick,
      groupCollapsed,
      onToggleGroup,
      onChangeEditingValue,
      onCaretChange,
      onCommitEdit,
      onCancelEdit,
      onApplyFilter,
      onSort,
    }) => {
      const style = evalCell?.style;
      const isNumeric = typeof evalCell?.value === "number";
      const align =
        style?.align ??
        (isNumeric ? SpreadsheetCellAlign.RIGHT : SpreadsheetCellAlign.LEFT);

      const cellStyle = buildGridCellStyle({
        width,
        evalCell,
        isSelected,
        rangeShadow,
        highlightColor,
        stickyLeft,
      });

      return (
        <td
          data-spreadsheet-cell="true"
          data-cell={formatCellAddress(row, col)}
          data-col={col}
          data-merged={rowSpan || colSpan ? "true" : undefined}
          rowSpan={rowSpan}
          colSpan={colSpan}
          style={cellStyle}
          onMouseDown={onMouseDown}
          onMouseEnter={onMouseEnter}
          onDoubleClick={onDoubleClick}
          className={cn(
            // scroll-mt/ml: chừa chỗ cho header cột (h-7) và cột số dòng (w-11) sticky khi scrollIntoView.
            "relative h-7 scroll-ml-11 scroll-mt-7 px-1.5 text-xs select-none",
            !suppressBottomGridBorder && "border-b",
            !suppressRightGridBorder && "border-r",
            TONE.gridLine,
            align === SpreadsheetCellAlign.RIGHT && "text-right",
            align === SpreadsheetCellAlign.CENTER && "text-center",
            style?.wrap
              ? "whitespace-normal break-words"
              : "whitespace-nowrap overflow-hidden text-ellipsis",
            stickyLeft !== undefined && !style?.bg && "bg-card",
            isActive &&
              "outline outline-2 -outline-offset-2 outline-primary z-10",
          )}
        >
          {isEditing ? (
            <SpreadsheetCellEditor
              value={editingValue}
              caretPos={caretPos ?? editingValue.length}
              onChangeValue={onChangeEditingValue}
              onCaretChange={(pos) => onCaretChange?.(pos)}
              onCommit={onCommitEdit}
              onCancel={onCancelEdit}
              pointOrigin={{ row, col }}
              pointBounds={sheet}
              initialMode={editMode}
            />
          ) : (
            <SpreadsheetGridCellContent
              col={col}
              sheet={sheet}
              evalCell={evalCell}
              note={note}
              groupCollapsed={groupCollapsed}
              onToggleGroup={onToggleGroup}
              showFilterButton={showFilterButton}
              evalMap={evalMap}
              onApplyFilter={onApplyFilter}
              onSort={onSort}
            />
          )}
          {showFillHandle && (
            <div
              aria-hidden="true"
              data-fill-handle="true"
              onMouseDown={onFillHandleMouseDown}
              className="absolute bottom-0 right-0 z-20 h-2 w-2 cursor-crosshair border border-card bg-primary"
            />
          )}
        </td>
      );
    },
    gridCellPropsEqual,
  );
SpreadsheetGridCell.displayName = "SpreadsheetGridCell";
