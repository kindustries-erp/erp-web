import * as React from "react";
import {
  formatCellAddress,
  formatSelectionRef,
  normalizeSelectionRange,
  useGridKeyFallback,
  useSpreadsheetFillDrag,
  type CellCoord,
} from "@/v2/core/spreadsheet-core";
import {
  formatSheetCell,
  pinnedOffsets,
} from "../../../domain/rules/sheetGrid.rule";
import {
  cellInputText,
  clampSelection,
  hasEditableCell,
  selectionStats,
  singleCell,
} from "../../../domain/rules/sheetSelection.rule";
import type {
  ReconciliationSheetGridProps,
  SheetGridStep,
} from "./ReconciliationSheetGrid.type";
import { ROW_NUMBER_WIDTH, SHEET_ROW_HEIGHT } from "./sheetGridMetrics";
import { useSheetGridColumnDrag } from "./useSheetGridColumnDrag";
import { useSheetGridEditing } from "./useSheetGridEditing";
import { useSheetGridEdits } from "./useSheetGridEdits";
import { useSheetGridKeyboard } from "./useSheetGridKeyboard";
import { useSheetGridMenu } from "./useSheetGridMenu";
import { useSheetGridOpening } from "./useSheetGridOpening";
import { useSheetGridSelection } from "./useSheetGridSelection";
import { useSheetGridViewport } from "./useSheetGridViewport";

const ORIGIN = singleCell({ row: 0, col: 0 });

/** Ghép vùng chọn, sửa ô, phím, chuột phải và nút kéo của lưới. `props.columns` đã có độ rộng người dùng chỉnh. */
export function useReconciliationSheetGrid(
  props: ReconciliationSheetGridProps,
) {
  const { rows, columns, describeCell, highlightRowId, sheetKey } = props;
  const viewport = useSheetGridViewport(rows.length);
  const { scrollRef } = viewport;
  // Cột cố định không chiếm quá nửa khung: màn hẹp tự bớt, màn rộng có lại.
  const offsets = React.useMemo(
    () => pinnedOffsets(columns, ROW_NUMBER_WIDTH, viewport.width / 2),
    [columns, viewport.width],
  );
  const latest = React.useRef(props);
  const latestOffsets = React.useRef(offsets);
  React.useLayoutEffect(() => {
    latest.current = props;
    latestOffsets.current = offsets;
  });
  const grid = useSheetGridSelection(latest, scrollRef, latestOffsets);
  const columnDrag = useSheetGridColumnDrag(latest, scrollRef, grid);
  const { select, focusGrid } = grid;
  const { editing, setEditing, open, move, actions } = useSheetGridEditing(
    latest,
    grid,
  );

  const autoPicked = useSheetGridOpening({
    sheetKey,
    hasRows: rows.length > 0,
    scrollRef,
    grid,
    setEditing,
  });

  // Chỉ cuộn khi đổi hàng đích, không cuộn lại mỗi lần số liệu tính lại.
  React.useEffect(() => {
    const index = highlightRowId
      ? latest.current.rows.findIndex((r) => r.id === highlightRowId)
      : -1;
    if (index < 0 || !scrollRef.current) return;
    scrollRef.current.scrollTop = Math.max(0, (index - 3) * SHEET_ROW_HEIGHT);
    select(singleCell({ row: index, col: 1 }), false);
    // Vừa nhảy sheet thì con trỏ còn ở nút đã mất: trả về lưới để dùng phím tiếp.
    if (document.activeElement === document.body) focusGrid();
  }, [highlightRowId, sheetKey, select, focusGrid, scrollRef]);

  const selection = React.useMemo(
    () =>
      grid.selection && rows.length
        ? clampSelection(grid.selection, rows.length, columns.length)
        : null,
    [grid.selection, rows.length, columns.length],
  );
  const range = React.useMemo(
    () => selection && normalizeSelectionRange(selection),
    [selection],
  );
  const target = selection ?? ORIGIN;
  const edits = useSheetGridEdits(props, target, select);
  const fill = useSpreadsheetFillDrag(
    React.useMemo(() => normalizeSelectionRange(target), [target]),
    edits.fillTo,
  );
  const shown = React.useMemo(
    () => (fill.target ? normalizeSelectionRange(fill.target) : range),
    [fill.target, range],
  );
  const keyboard = useSheetGridKeyboard({
    props,
    selection: target,
    select,
    edits,
    editing: editing !== null,
    onOpen: open,
  });
  useGridKeyFallback({
    gridRef: scrollRef,
    onKeyDown: keyboard.onKeyDown,
    disabled: editing !== null,
  });
  const menu = useSheetGridMenu({ props, grid, selection: target, edits });
  const active = selection?.start;
  const editable = (row: number, col: number) =>
    Boolean(describeCell?.(rows[row]?.id, columns[col]?.key)?.editable);

  const activeEditable = active ? editable(active.row, active.col) : false;
  const activeText = active ? cellInputText(props, active) : "";
  const { formulas } = props;
  const [activeRowId, activeKey] = active
    ? [rows[active.row]?.id, columns[active.col]?.key]
    : [];
  const formula = React.useMemo(
    () =>
      activeRowId && activeKey && !activeEditable
        ? (formulas?.cell(activeRowId, activeKey) ?? null)
        : null,
    [formulas, activeRowId, activeKey, activeEditable],
  );

  /** Địa chỉ theo chữ cột đang hiện, tính cả cột bị ẩn. */
  const lettered = ({ row, col }: CellCoord) => ({
    row,
    col: columns[col]?.position ?? col,
  });

  return {
    scrollRef,
    selection,
    /** Ô do trang tự chọn lúc mở: chưa hiện thẻ tóm tắt, để không che bảng. */
    autoPicked,
    /** Vùng đang tô; lúc kéo nút góc là vùng sẽ chép tới. */
    range: shown,
    window: viewport.window,
    offsets,
    columnDrop: columnDrag.drop,
    stats: React.useMemo(
      () => selection && selectionStats({ rows, columns }, selection),
      [selection, rows, columns],
    ),
    editing,
    actions,
    menu,
    fillStart:
      !editing && selection && hasEditableCell(props, selection)
        ? fill.start
        : undefined,
    input: {
      // Đổi ô hoặc đổi nội dung thì ô nhập lấy lại chữ mới.
      cellKey: active ? formatCellAddress(active.row, active.col) : "",
      selectionRef: selection
        ? formatSelectionRef({
            start: lettered(selection.start),
            end: lettered(selection.end),
          })
        : "",
      text: activeText,
      editable: activeEditable,
      formula,
      result:
        formula && active
          ? formatSheetCell(
              rows[active.row].cells[columns[active.col].key],
              columns[active.col].format,
            )
          : undefined,
      onCommit: (raw: string | null, step?: SheetGridStep) => {
        if (active && raw !== null) edits.input(active, raw);
        if (step) move(step);
      },
      onDone: focusGrid,
    },
    handlers: {
      ...grid.pointer,
      ...keyboard,
      onMouseDown: (event: React.MouseEvent) => {
        if (!columnDrag.onMouseDown(event)) grid.pointer.onMouseDown(event);
      },
      onScroll: viewport.onScroll,
      onContextMenu: menu.onContextMenu,
      onMouseOver: (event: React.MouseEvent) => {
        if (!fill.active) return grid.pointer.onMouseOver(event);
        const hit = grid.hitAt(event);
        if (hit?.axis === "cell") fill.enter(hit.row, hit.col);
      },
      onDoubleClick: (event: React.MouseEvent) => {
        const hit = grid.hitAt(event);
        if (hit?.axis === "cell" && editable(hit.row, hit.col)) open(hit);
      },
      onFocus: (event: React.FocusEvent) => {
        if (event.target === event.currentTarget && !grid.current.current) {
          select(ORIGIN, false);
        }
      },
    },
  };
}
