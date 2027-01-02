import * as React from "react";
import {
  extractFormulaHighlightRanges,
  parseCellAddress,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../../../model";
import type {
  CellCoord,
  HiddenAxis,
  SpreadsheetCellFormat,
  SpreadsheetContextTarget,
  SpreadsheetEditingSource,
  SpreadsheetEditMode,
} from "../../../model";
import { SpreadsheetCrosshair } from "../../molecules/spreadsheet-crosshair";
import { useSpreadsheetGrid } from "./SpreadsheetGrid.hook";
import { SpreadsheetGridHeaderRow } from "./SpreadsheetGridHeaderRow";
import { SpreadsheetGridRow, type GridLatest } from "./SpreadsheetGridRow";
import { useGridFocusScroll } from "./useGridFocusScroll";
import { useGridRowWindow } from "./useGridRowWindow";
import { useSpreadsheetFillDrag } from "./useSpreadsheetFillDrag";

export interface SpreadsheetGridProps {
  sheet: SpreadsheetSheet;
  evalMap: Record<string, EvaluatedCell>;
  visibleRows: Set<number> | null;
  selection: SelectionRange;
  editingAddr: string | null;
  editingSource: SpreadsheetEditingSource | null;
  /** Chế độ phím của phiên sửa ô hiện tại, xem `SpreadsheetEditMode`. */
  editingMode?: SpreadsheetEditMode;
  editingValue: string;
  caretPos?: number;
  onSelect: (range: SelectionRange) => void;
  onStartEdit: (addr: string, initialValue?: string) => void;
  /** fillSelection: Ctrl+Enter, điền giá trị vào cả vùng đang chọn. */
  onCommitEdit: (addr: string, value: string, fillSelection?: boolean) => void;
  onCancelEdit: () => void;
  onChangeEditingValue: (val: string) => void;
  onCaretChange?: (pos: number) => void;
  onFillDown?: () => void;
  onFillRight?: () => void;
  /** Kéo fill handle xong: vùng đích (chứa vùng đang chọn). Không truyền thì ẩn fill handle. */
  onFillRange?: (target: SelectionRange) => void;
  onAutoSum?: () => void;
  onInsertToday?: () => void;
  onToggleBold?: () => void;
  onToggleItalic?: () => void;
  onToggleUnderline?: () => void;
  onToggleStrike?: () => void;
  onApplyFormat?: (format: SpreadsheetCellFormat) => void;
  onToggleFilter?: () => void;
  onOpenFind?: (withReplace: boolean) => void;
  onClearRange: () => void;
  onResizeCol: (col: number, width: number) => void;
  /** Kéo thả header dòng/cột đã chọn trọn: chỗ chèn `to` (chỉ số gốc). */
  onMoveRows?: (to: number) => void;
  onMoveCols?: (to: number) => void;
  /** Ctrl+9 / Ctrl+Shift+9 / Ctrl+0 / Ctrl+Shift+0 và double-click dấu ẩn trên header. */
  onHideRows?: () => void;
  onUnhideRows?: () => void;
  onHideCols?: () => void;
  onUnhideCols?: () => void;
  onUnhideAt?: (axis: HiddenAxis, index: number) => void;
  /** Ctrl+-: xóa các dòng hoặc cột đang chọn. */
  onDeleteRows?: () => void;
  onDeleteCols?: () => void;
  /** Ctrl+Shift++: chèn thêm dòng hoặc cột. */
  onInsertRows?: () => void;
  onInsertCols?: () => void;
  /** Shift+F2: thêm/sửa ghi chú ô đang chọn. */
  onEditNote?: () => void;
  /** Alt+↑/↓, Ctrl+Shift+PageUp / PageDown: sang sheet trước, sheet sau. */
  onStepSheet?: (step: 1 | -1) => void;
  onApplyFilter: (col: number, values: string[] | null) => void;
  onSort: (col: number, dir: "asc" | "desc") => void;
  /** Ctrl+C/X (sự kiện native `copy`/`cut`): trả TSV của vùng đang chọn. */
  onCopyText: () => string;
  /** Ctrl+X: xóa vùng sau khi đã ghi vào clipboard. */
  onCutDone: () => void;
  onPasteText: (text: string) => void;
  onPasteValues?: (text: string) => void;
  onOpenContextMenu?: (
    position: { x: number; y: number },
    target: SpreadsheetContextTarget,
    at: CellCoord,
  ) => void;
  /** Bấm đúp ô; không truyền thì mở sửa ô. Sheet pivot dùng để xem dòng gốc. */
  onCellDoubleClick?: (row: number, col: number) => void;
  /** Ô nhãn nhóm của pivot có nút thu gọn; null là ô thường. */
  groupToggleAt?: (
    row: number,
    col: number,
  ) => { id: string; collapsed: boolean } | null;
  onToggleGroup?: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
}

export const SpreadsheetGrid: React.FC<SpreadsheetGridProps> = (props) => {
  const { sheet, visibleRows, selection, editingAddr, editingValue } = props;
  const grid = useSpreadsheetGrid(props);
  const fill = useSpreadsheetFillDrag(grid.normRange, props.onFillRange);
  const latest = React.useRef<GridLatest>({ props, grid, fill });
  latest.current = { props, grid, fill };
  const gridRef = React.useRef<HTMLDivElement>(null);
  const rows = useGridRowWindow({
    gridRef,
    sheet,
    visibleRows,
    editingRow: editingAddr
      ? (parseCellAddress(editingAddr)?.row ?? null)
      : null,
  });
  useGridFocusScroll({
    gridRef,
    scrollToRow: rows.scrollToRow,
    editingAddr,
    activeCell: selection.start,
    sheetId: sheet.id,
    onKeyDown: grid.handleGridKeyDown,
  });

  const formulaHighlights = React.useMemo(
    () =>
      editingAddr && editingValue.startsWith("=")
        ? extractFormulaHighlightRanges(editingValue, sheet.name)
        : [],
    [editingAddr, editingValue, sheet.name],
  );

  return (
    <div
      ref={gridRef}
      tabIndex={0}
      data-spreadsheet-grid="true"
      onScroll={rows.onScroll}
      onKeyDown={grid.handleGridKeyDown}
      onCopy={grid.handleCopy}
      onCut={grid.handleCut}
      onPaste={grid.handlePaste}
      onContextMenu={grid.handleContextMenu}
      className="relative flex-1 overflow-auto overscroll-contain rounded-xl border border-border bg-card shadow-xs focus:outline-none"
    >
      <SpreadsheetCrosshair
        row={`[data-grid-row="${selection.start.row}"]`}
        col={`[data-col="${selection.start.col}"]`}
        cell="td[data-cell]"
      />
      <table className="border-collapse table-fixed">
        <SpreadsheetGridHeaderRow
          sheet={sheet}
          range={grid.normRange}
          drop={grid.headerDrag.drop}
          hiddenCols={grid.hiddenCols}
          onUnhideAt={(col) => props.onUnhideAt?.("col", col)}
          evalMap={props.evalMap}
          onHeaderMouseDown={grid.headerDrag.startColHeader}
          onStartResize={grid.startColResize}
          onAutoFit={grid.autoFitCol}
          frozenLefts={grid.frozenLefts}
        />
        <tbody>
          {rows.items.map((item) =>
            item.kind === "gap" ? (
              <tr key={`gap-${item.before}`} aria-hidden>
                <td className="p-0" style={{ height: item.height }} />
              </tr>
            ) : (
              <SpreadsheetGridRow
                key={item.row}
                row={item.row}
                props={props}
                grid={grid}
                fill={fill}
                highlights={formulaHighlights}
                latest={latest}
              />
            ),
          )}
        </tbody>
      </table>
    </div>
  );
};
