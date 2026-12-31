import * as React from "react";
import {
  parseCellAddress,
  useSpreadsheetGridClipboard,
  useSpreadsheetGridKeys,
  type CellCoord,
  type SelectionRange,
} from "@/v2/core/spreadsheet-core";
import {
  planClear,
  planFill,
  planInput,
  planPaste,
  selectionToText,
  singleCell,
  toKeyboardSheet,
  type SheetEditPlan,
} from "../../../domain/rules/sheetSelection.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import {
  SHEET_ROW_HEIGHT,
  type SheetGridSelection,
} from "./useSheetGridSelection";

const NONE = () => undefined;
const ORIGIN: SelectionRange = singleCell({ row: 0, col: 0 });
/** Hôm nay theo giờ máy, dạng `dd/mm/yyyy`. */
const todayText = () => new Date().toLocaleDateString("en-GB");

interface Params {
  props: ReconciliationSheetGridProps;
  grid: SheetGridSelection;
  editing: boolean;
  /** F2 hoặc gõ chữ: mở ô điền, hoặc mở chứng từ ở ô liên kết. */
  onOpen: (cell: CellCoord, initial?: string) => void;
}

/** Phím tắt và copy/dán của lưới: dùng bộ phím của `spreadsheet-core`, chỉ nối vào các ô điền được. */
export function useSheetGridKeyboard({ props, grid, editing, onOpen }: Params) {
  const { rows, columns, onEdit } = props;
  const selection = grid.selection ?? ORIGIN;
  const sheet = React.useMemo(
    () => toKeyboardSheet({ rows, columns }),
    [rows, columns],
  );
  const run = ({ edits, skipped }: SheetEditPlan) => {
    if (edits.length || skipped) onEdit?.(edits, skipped);
  };
  const clear = () => run(planClear(props, selection));
  const paste = (text: string) => {
    const { range, ...plan } = planPaste(props, selection, text);
    run(plan);
    grid.select(range, false);
  };

  const editingAddr = editing ? "editing" : null;
  const { handleGridKeyDown } = useSpreadsheetGridKeys({
    sheet,
    selection,
    editingAddr,
    onSelect: grid.select,
    onStartEdit: (addr, initial) => {
      const cell = parseCellAddress(addr);
      if (cell) onOpen(cell, initial);
    },
    onClearRange: clear,
    onUndo: props.onUndo ?? NONE,
    onRedo: props.onRedo ?? NONE,
    onSave: props.onSave ?? NONE,
    onFillDown: () => run(planFill(props, selection, "down")),
    onFillRight: () => run(planFill(props, selection, "right")),
    onInsertToday: () => run(planInput(props, selection.start, todayText())),
    onOpenFind: props.onFind,
  });
  const clipboard = useSpreadsheetGridClipboard({
    editingAddr,
    onCopyText: () => selectionToText(props, selection),
    onCutDone: clear,
    onPasteText: paste,
    onPasteValues: paste,
  });

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Ô nhập, bộ lọc cột và popup nằm trong cây React của lưới nhưng tự xử lý phím.
    if (event.target !== event.currentTarget || editing || !rows.length) return;
    clipboard.trackKey(event);
    const { start, end } = selection;
    if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      const height = event.currentTarget.clientHeight;
      const page = Math.max(1, Math.floor(height / SHEET_ROW_HEIGHT) - 4);
      const from = event.shiftKey ? end : start;
      const next = {
        ...from,
        row: from.row + (event.key === "PageDown" ? page : -page),
      };
      grid.select(event.shiftKey ? { start, end: next } : singleCell(next));
      return;
    }
    // Hết hàng thì Tab đi tiếp ra ngoài lưới, để dùng được trang chỉ bằng bàn phím.
    const edge = event.shiftKey ? 0 : columns.length - 1;
    if (event.key === "Tab" && start.col === edge) return;
    handleGridKeyDown(event);
  };

  return {
    onKeyDown,
    onCopy: clipboard.handleCopy,
    onCut: clipboard.handleCut,
    onPaste: clipboard.handlePaste,
  };
}
