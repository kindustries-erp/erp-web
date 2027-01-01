import * as React from "react";
import {
  computeAutofitWidth,
  formatCellAddress,
  frozenColOffsets,
  hiddenSet,
  normalizeSelectionRange,
  type HiddenAxis,
  parseCellAddress,
  SpreadsheetContextTarget,
  type CellCoord,
  type EvaluatedCell,
  SPREADSHEET_DEFAULT_COL_WIDTH,
} from "../../../model";
import { measureCellText } from "../../../utils/measureCellText";
import {
  useSpreadsheetGridKeys,
  type UseSpreadsheetGridKeysParams,
} from "./useSpreadsheetGridKeys";
import {
  useSpreadsheetGridPointer,
  type UseSpreadsheetGridPointerParams,
} from "./useSpreadsheetGridPointer";
import { useSpreadsheetHeaderDrag } from "./useSpreadsheetHeaderDrag";
import { buildMergeLayout } from "./spreadsheetMergeLayout.helper";
import {
  useSpreadsheetGridClipboard,
  type UseSpreadsheetGridClipboardParams,
} from "./useSpreadsheetGridClipboard";

export interface UseSpreadsheetGridParams
  extends
    UseSpreadsheetGridKeysParams,
    UseSpreadsheetGridPointerParams,
    UseSpreadsheetGridClipboardParams {
  evalMap: Record<string, EvaluatedCell>;
  onCancelEdit: () => void;
  onResizeCol: (col: number, width: number) => void;
  /** Kéo thả header: dời khối dòng/cột đang chọn tới chỗ chèn `to`. */
  onMoveRows?: (to: number) => void;
  onMoveCols?: (to: number) => void;
  /** Double-click dấu ẩn trên header: hiện khối dòng/cột ẩn chứa `index`. */
  onUnhideAt?: (axis: HiddenAxis, index: number) => void;
  /** Chuột phải trên ô / số dòng / tiêu đề cột (khi không sửa ô). */
  onOpenContextMenu?: (
    position: { x: number; y: number },
    target: SpreadsheetContextTarget,
    at: CellCoord,
  ) => void;
}

export const DEFAULT_COL_WIDTH = SPREADSHEET_DEFAULT_COL_WIDTH;
/** Độ rộng cột số dòng (`w-11`), mốc `left` cho cột cố định. */
export const ROW_HEADER_WIDTH = 44;
/** Đệm ngang khi tự giãn cột: px-1.5 hai bên + viền; thêm chỗ cho nút lọc. */
const AUTOFIT_PADDING = 16;
const FILTER_BUTTON_WIDTH = 22;
const MIN_COL_WIDTH = 56;
const MAX_COL_WIDTH = 400;

/** Ghép chuột (point-and-click công thức), bàn phím và dán cho lưới. */
export function useSpreadsheetGrid(params: UseSpreadsheetGridParams) {
  const { sheet, selection, editingAddr, onResizeCol, evalMap } = params;
  const { handleCellMouseDown, handleCellMouseEnter } =
    useSpreadsheetGridPointer(params);
  const clipboard = useSpreadsheetGridClipboard(params);
  const keys = useSpreadsheetGridKeys(params);
  const headerDrag = useSpreadsheetHeaderDrag({
    sheet,
    selection,
    disabled: Boolean(editingAddr),
    onSelect: params.onSelect,
    onMoveRows: params.onMoveRows,
    onMoveCols: params.onMoveCols,
  });
  const hiddenCols = React.useMemo(() => hiddenSet(sheet, "col"), [sheet]);
  const { visibleRows } = params;
  const mergeLayout = React.useMemo(
    () =>
      buildMergeLayout(
        sheet,
        (r) => !visibleRows || visibleRows.has(r),
        hiddenCols,
        (c) => sheet.colWidths?.[String(c)] ?? DEFAULT_COL_WIDTH,
      ),
    [hiddenCols, sheet, visibleRows],
  );
  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!editingAddr) clipboard.trackKey(e);
    keys.handleGridKeyDown(e);
  };

  const startColResize = (col: number, startX: number) => {
    const startWidth = sheet.colWidths?.[String(col)] ?? DEFAULT_COL_WIDTH;
    const onMove = (ev: MouseEvent) => {
      const width = startWidth + ev.clientX - startX;
      onResizeCol(col, Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, width)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /** Ủy quyền chuột phải: tìm ô / số dòng / tiêu đề cột qua data-attribute. */
  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    const open = params.onOpenContextMenu;
    if (!open || editingAddr) return;
    const el = e.target as HTMLElement;
    const cell = el.closest<HTMLElement>("[data-cell]")?.dataset.cell;
    const rowHeader = el.closest<HTMLElement>("[data-row-header]");
    const colHeader = el.closest<HTMLElement>("[data-col-header]");
    const coord = cell ? parseCellAddress(cell) : null;
    const pos = { x: e.clientX, y: e.clientY };
    if (coord)
      open(pos, SpreadsheetContextTarget.CELL, {
        row: coord.row,
        col: coord.col,
      });
    else if (rowHeader)
      open(pos, SpreadsheetContextTarget.ROW_HEADER, {
        row: Number(rowHeader.dataset.rowHeader),
        col: 0,
      });
    else if (colHeader)
      open(pos, SpreadsheetContextTarget.COL_HEADER, {
        row: 0,
        col: Number(colHeader.dataset.colHeader),
      });
    else return;
    e.preventDefault();
  };

  /** Double-click tay kéo cột: giãn vừa nội dung dài nhất (như Excel). */
  const autoFitCol = (col: number) => {
    const entries = Array.from({ length: sheet.rowCount }, (_, row) => {
      const cell = evalMap[formatCellAddress(row, col)];
      return {
        text: cell?.display ?? "",
        fontSize: cell?.style?.fontSize,
        bold: cell?.style?.bold,
      };
    });
    const padding =
      AUTOFIT_PADDING + (sheet.filterRow != null ? FILTER_BUTTON_WIDTH : 0);
    onResizeCol(
      col,
      computeAutofitWidth(entries, measureCellText, {
        min: MIN_COL_WIDTH,
        max: MAX_COL_WIDTH,
        padding,
      }),
    );
  };

  return {
    normRange: normalizeSelectionRange(selection),
    startColResize,
    autoFitCol,
    frozenLefts: frozenColOffsets(sheet, DEFAULT_COL_WIDTH, ROW_HEADER_WIDTH),
    handleCellMouseDown,
    handleCellMouseEnter,
    handleGridKeyDown,
    handleCopy: clipboard.handleCopy,
    handleCut: clipboard.handleCut,
    handlePaste: clipboard.handlePaste,
    handleContextMenu,
    headerDrag,
    hiddenRows: hiddenSet(sheet, "row"),
    hiddenCols,
    mergeLayout,
  };
}
