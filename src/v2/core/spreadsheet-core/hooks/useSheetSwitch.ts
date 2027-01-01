import * as React from "react";
import type { SelectionRange, SpreadsheetSheet } from "../model";

const A1: SelectionRange = {
  start: { row: 0, col: 0 },
  end: { row: 0, col: 0 },
};

/** Sheet đứng cạnh sheet đang mở; ở đầu hoặc cuối thì `null`. */
export const neighborSheetId = (
  sheets: { id: string }[],
  activeId: string,
  step: 1 | -1,
): string | null =>
  sheets[sheets.findIndex((s) => s.id === activeId) + step]?.id ?? null;

interface Params {
  sheets: SpreadsheetSheet[];
  activeSheetId: string;
  setActiveSheetId: (id: string) => void;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  /** Đang gõ dở một ô thì giữ vùng chọn, để ô đang gõ không nhảy theo. */
  editing: boolean;
}

/** Chuyển sheet và nhớ ô đang chọn của từng sheet. */
export function useSheetSwitch({
  sheets,
  activeSheetId,
  setActiveSheetId,
  selection,
  setSelection,
  editing,
}: Params) {
  const memory = React.useRef(new Map<string, SelectionRange>());
  const selectSheet = (id: string) => {
    if (id === activeSheetId) return;
    setActiveSheetId(id);
    if (editing) return;
    memory.current.set(activeSheetId, selection);
    const sheet = sheets.find((s) => s.id === id);
    const saved = memory.current.get(id);
    // Sheet đã bớt dòng, cột từ lần trước thì về A1.
    const fits =
      saved &&
      sheet &&
      Math.max(saved.start.row, saved.end.row) < sheet.rowCount &&
      Math.max(saved.start.col, saved.end.col) < sheet.colCount;
    setSelection(fits ? saved : A1);
  };
  return {
    selectSheet,
    stepSheet: (step: 1 | -1) => {
      const next = neighborSheetId(sheets, activeSheetId, step);
      if (next) selectSheet(next);
    },
  };
}
