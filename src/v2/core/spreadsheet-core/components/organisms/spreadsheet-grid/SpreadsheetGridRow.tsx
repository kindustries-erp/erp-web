import * as React from "react";
import {
  formatCellAddress,
  normalizeSelectionRange,
  SpreadsheetEditingSource,
} from "../../../model";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import type { SpreadsheetGridProps } from "./SpreadsheetGrid";
import {
  DEFAULT_COL_WIDTH,
  type useSpreadsheetGrid,
} from "./SpreadsheetGrid.hook";

import {
  findHighlight,
  rangeCellDecor,
  selectionAfterCommit,
  type FormulaHighlight,
} from "./spreadsheetGrid.helper";
import { GRID_ROW_HEIGHT } from "./gridRowWindow.helper";
import { SpreadsheetGridCell } from "./SpreadsheetGridCell";
import type { SpreadsheetFillDrag } from "./useSpreadsheetFillDrag";

export interface SpreadsheetGridRowProps {
  row: number;
  props: SpreadsheetGridProps;
  grid: ReturnType<typeof useSpreadsheetGrid>;
  fill: SpreadsheetFillDrag;
  highlights: FormulaHighlight[];
  /** Trạng thái mới nhất của lưới, cho các hàm gắn ở ô không vẽ lại (xem `gridCellPropsEqual`). */
  latest: React.RefObject<GridLatest>;
}

export interface GridLatest {
  props: SpreadsheetGridProps;
  grid: ReturnType<typeof useSpreadsheetGrid>;
  fill: SpreadsheetFillDrag;
}

/** Một dòng của lưới: ô số dòng + các ô; ô góc dưới phải vùng chọn có fill handle. */
const GridRow: React.FC<SpreadsheetGridRowProps> = ({
  row,
  props,
  grid,
  fill,
  highlights,
  latest,
}) => {
  const { sheet, evalMap, selection, editingAddr, editingValue } = props;
  const norm = grid.normRange;
  const fillNorm = fill.target ? normalizeSelectionRange(fill.target) : null;
  const isRowSelected = row >= norm.minRow && row <= norm.maxRow;
  const wholeRows = norm.minCol === 0 && norm.maxCol === sheet.colCount - 1;
  const drop = grid.headerDrag.drop;
  const rowDrop = drop?.axis === "row" ? drop.at : null;
  const afterHidden = grid.hiddenRows.has(row - 1);
  const isFrozenRow = Boolean(sheet.freezeRow && row < sheet.freezeRow);
  const firstColHasLeftBorder = Boolean(
    evalMap[formatCellAddress(row, 0)]?.style?.border?.left,
  );
  return (
    <tr
      data-grid-row={row}
      className={isFrozenRow ? "sticky z-[15] bg-card" : undefined}
      style={isFrozenRow ? { top: GRID_ROW_HEIGHT * (row + 1) } : undefined}
    >
      <td
        data-row-header={row}
        data-drop-before={rowDrop === row || undefined}
        onMouseDown={(e) =>
          latest.current?.grid.headerDrag.startRowHeader(row, e)
        }
        onDoubleClick={() => afterHidden && props.onUnhideAt?.("row", row - 1)}
        data-hidden-before={afterHidden || undefined}
        className={cn(
          "sticky left-0 z-10 h-7 w-11 min-w-[44px] border-b border-border text-center text-[11px] font-medium select-none",
          !firstColHasLeftBorder && "border-r",
          isRowSelected ? TONE.headerActive : "bg-muted text-muted-foreground",
          isRowSelected && wholeRows && "cursor-grab",
          rowDrop === row && TONE.dropRowBefore,
          afterHidden && TONE.hiddenRowMark,
          rowDrop === row + 1 &&
            row === sheet.rowCount - 1 &&
            TONE.dropRowAfter,
        )}
      >
        {row + 1}
      </td>
      {Array.from({ length: sheet.colCount }, (_, visCol) => {
        if (grid.hiddenCols.has(visCol)) return null;
        const at = formatCellAddress(row, visCol);
        if (grid.mergeLayout.covered.has(at)) return null;
        const merged = grid.mergeLayout.anchors.get(at);
        // Ô gộp: vẽ ở dòng/cột hiện đầu tiên nhưng mang dữ liệu và tọa độ của ô trên-trái.
        const cellRow = merged?.anchorRow ?? row;
        const col = merged?.anchorCol ?? visCol;
        const end = merged
          ? { row: merged.endRow, col: merged.endCol }
          : { row: cellRow, col };
        const addr = formatCellAddress(cellRow, col);
        const decor = rangeCellDecor(
          cellRow,
          col,
          fillNorm ?? norm,
          undefined,
          end,
        );
        const isEditing =
          editingAddr === addr &&
          props.editingSource === SpreadsheetEditingSource.CELL;
        return (
          <SpreadsheetGridCell
            key={addr}
            row={cellRow}
            col={col}
            rowSpan={merged?.rowSpan}
            colSpan={merged?.colSpan}
            width={
              merged?.width ??
              sheet.colWidths?.[String(col)] ??
              DEFAULT_COL_WIDTH
            }
            stickyLeft={grid.frozenLefts[col]}
            sheet={sheet}
            evalCell={evalMap[addr]}
            note={sheet.cells[addr]?.note}
            isSelected={decor.inRange}
            rangeShadow={decor.shadow}
            isActive={
              cellRow === selection.start.row && col === selection.start.col
            }
            isEditing={isEditing}
            editMode={props.editingMode}
            showFillHandle={
              Boolean(props.onFillRange) &&
              !editingAddr &&
              end.row === norm.maxRow &&
              end.col === norm.maxCol
            }
            onFillHandleMouseDown={(e) => latest.current?.fill.start(e)}
            editingValue={editingValue}
            caretPos={props.caretPos}
            highlightColor={findHighlight(highlights, row, col)?.color}
            showFilterButton={
              sheet.filterRow === row &&
              (!sheet.filterColRange ||
                (col >= sheet.filterColRange[0] &&
                  col <= sheet.filterColRange[1]))
            }
            suppressRightGridBorder={
              visCol + 1 < sheet.colCount &&
              Boolean(
                evalMap[formatCellAddress(row, visCol + 1)]?.style?.border
                  ?.left,
              )
            }
            suppressBottomGridBorder={
              row + 1 < sheet.rowCount &&
              Boolean(
                evalMap[formatCellAddress(row + 1, visCol)]?.style?.border?.top,
              )
            }
            evalMap={evalMap}
            onMouseDown={(e) =>
              latest.current?.grid.handleCellMouseDown(
                cellRow,
                col,
                e.shiftKey,
                e,
              )
            }
            onMouseEnter={() => {
              const now = latest.current;
              if (now?.fill.active) now.fill.enter(cellRow, col);
              else now?.grid.handleCellMouseEnter(cellRow, col);
            }}
            onDoubleClick={() => {
              const now = latest.current?.props;
              if (now?.onCellDoubleClick) now.onCellDoubleClick(cellRow, col);
              else now?.onStartEdit(addr);
            }}
            groupCollapsed={props.groupToggleAt?.(cellRow, col)?.collapsed}
            onToggleGroup={() => {
              const now = latest.current?.props;
              const group = now?.groupToggleAt?.(cellRow, col);
              if (group) now?.onToggleGroup?.(group.id);
            }}
            onChangeEditingValue={props.onChangeEditingValue}
            onCaretChange={props.onCaretChange}
            onCommitEdit={(dRow, dCol, fillSelection) => {
              props.onCommitEdit(addr, editingValue, fillSelection);
              if (dRow || dCol)
                props.onSelect(
                  selectionAfterCommit(
                    sheet,
                    { row: cellRow, col },
                    dRow,
                    dCol,
                  ),
                );
            }}
            onCancelEdit={props.onCancelEdit}
            onApplyFilter={props.onApplyFilter}
            onSort={props.onSort}
          />
        );
      })}
    </tr>
  );
};

/** Cuộn chỉ đổi danh sách dòng: `props` của lưới vẫn là đối tượng cũ nên dòng đã vẽ được giữ nguyên. */
export const SpreadsheetGridRow = React.memo(
  GridRow,
  (prev, next) =>
    prev.row === next.row &&
    prev.props === next.props &&
    prev.highlights === next.highlights &&
    prev.fill.target === next.fill.target &&
    prev.grid.headerDrag.drop === next.grid.headerDrag.drop,
);
SpreadsheetGridRow.displayName = "SpreadsheetGridRow";
