import * as React from "react";
import {
  parseCellAddress,
  useSpreadsheetGridClipboard,
  useSpreadsheetGridKeys,
  type CellCoord,
  type SelectionRange,
} from "@/v2/core/spreadsheet-core";
import {
  singleCell,
  toKeyboardSheet,
} from "../../../domain/rules/sheetSelection.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { SHEET_ROW_HEIGHT } from "./sheetGridMetrics";
import type { SheetGridEdits } from "./useSheetGridEdits";
import type { SheetGridSelection } from "./useSheetGridSelection";

const NONE = () => undefined;
/** Hôm nay theo giờ máy, dạng `dd/mm/yyyy`. */
const todayText = () => new Date().toLocaleDateString("en-GB");

interface Params {
  props: ReconciliationSheetGridProps;
  selection: SelectionRange;
  select: SheetGridSelection["select"];
  edits: SheetGridEdits;
  editing: boolean;
  /** F2 hoặc gõ chữ: mở ô điền, hoặc mở chứng từ ở ô liên kết. */
  onOpen: (cell: CellCoord, initial?: string) => void;
}

/** Phím tắt và copy/dán của lưới: dùng bộ phím của `spreadsheet-core`, chỉ nối vào các ô điền được. */
export function useSheetGridKeyboard({
  props,
  selection,
  select,
  edits,
  editing,
  onOpen,
}: Params) {
  const { rows, columns } = props;
  const sheet = React.useMemo(
    () => toKeyboardSheet({ rows, columns }),
    [rows, columns],
  );
  const editingAddr = editing ? "editing" : null;
  const { handleGridKeyDown } = useSpreadsheetGridKeys({
    sheet,
    selection,
    editingAddr,
    onSelect: select,
    onStartEdit: (addr, initial) => {
      const cell = parseCellAddress(addr);
      if (cell) onOpen(cell, initial);
    },
    onClearRange: edits.clear,
    onUndo: props.onUndo ?? NONE,
    onRedo: props.onRedo ?? NONE,
    onSave: props.onSave ?? NONE,
    onFillDown: () => edits.fill("down"),
    onFillRight: () => edits.fill("right"),
    onInsertToday: () => edits.input(selection.start, todayText()),
    onOpenFind: props.onFind,
    onStepSheet: props.onStepSheet,
  });
  const clipboard = useSpreadsheetGridClipboard({
    editingAddr,
    onCopyText: edits.copyText,
    onCutDone: edits.clear,
    onPasteText: edits.paste,
    onPasteValues: edits.paste,
  });

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // Ô nhập, bộ lọc cột và popup nằm trong cây React của lưới nhưng tự xử lý phím.
    if (event.target !== event.currentTarget || editing) return;
    const meta = event.ctrlKey || event.metaKey;
    const page = event.key === "PageDown" || event.key === "PageUp";
    const vertical = event.key === "ArrowDown" || event.key === "ArrowUp";
    const stepsSheet = (page && meta) || (vertical && event.altKey);
    // Sheet không có hàng nào vẫn chuyển đi được.
    if (!rows.length && !stepsSheet) return;
    clipboard.trackKey(event);
    const { start, end } = selection;
    if (page && !meta) {
      event.preventDefault();
      const height = event.currentTarget.clientHeight;
      const step = Math.max(1, Math.floor(height / SHEET_ROW_HEIGHT) - 4);
      const from = event.shiftKey ? end : start;
      const next = {
        ...from,
        row: from.row + (event.key === "PageDown" ? step : -step),
      };
      select(event.shiftKey ? { start, end: next } : singleCell(next));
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
