import * as React from "react";
import {
  formatCellAddress,
  setCellNote,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

export interface UseSpreadsheetNoteOpsParams {
  activeSheet: SpreadsheetSheet;
  selection: SelectionRange;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
  onPivotLocked?: () => void;
}

/** Ghi chú của ô đang chọn: mở hộp sửa (menu, Shift+F2), lưu, xóa. */
export function useSpreadsheetNoteOps({
  activeSheet,
  selection,
  updateActiveSheet,
  onPivotLocked,
}: UseSpreadsheetNoteOpsParams) {
  const [editorAddr, setEditorAddr] = React.useState<string | null>(null);
  const activeAddr = formatCellAddress(
    selection.start.row,
    selection.start.col,
  );
  const activeNote = activeSheet.cells[activeAddr]?.note ?? "";

  const openEditor = React.useCallback(
    () => (activeSheet.pivot ? onPivotLocked?.() : setEditorAddr(activeAddr)),
    [activeAddr, activeSheet.pivot, onPivotLocked],
  );
  const closeEditor = React.useCallback(() => setEditorAddr(null), []);

  const saveNote = React.useCallback(
    (text: string) => {
      if (editorAddr)
        updateActiveSheet((s) => setCellNote(s, editorAddr, text));
      setEditorAddr(null);
    },
    [editorAddr, updateActiveSheet],
  );

  const deleteNote = React.useCallback(
    () => updateActiveSheet((s) => setCellNote(s, activeAddr, "")),
    [activeAddr, updateActiveSheet],
  );

  return {
    activeNote,
    editorAddr,
    editorNote: editorAddr ? (activeSheet.cells[editorAddr]?.note ?? "") : "",
    openEditor,
    closeEditor,
    saveNote,
    deleteNote,
  };
}

export type SpreadsheetNoteOps = ReturnType<typeof useSpreadsheetNoteOps>;
