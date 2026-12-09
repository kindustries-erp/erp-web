import * as React from "react";
import type { SpreadsheetSheet } from "../model";

const MAX_HISTORY = 50;

/** Danh sách sheet kèm undo/redo (tối đa 50 bước) và cờ "có thay đổi chưa lưu". */
export function useSpreadsheetHistory(
  initialSheets: () => SpreadsheetSheet[],
  initialDirty = false,
) {
  const [sheets, setSheets] = React.useState<SpreadsheetSheet[]>(initialSheets);
  const [isDirty, setIsDirty] = React.useState(initialDirty);
  const [history, setHistory] = React.useState<SpreadsheetSheet[][]>([]);
  const [redoStack, setRedoStack] = React.useState<SpreadsheetSheet[][]>([]);

  const commitSheets = React.useCallback(
    (updater: (prev: SpreadsheetSheet[]) => SpreadsheetSheet[]) => {
      setSheets((prev) => {
        const next = updater(prev);
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
        setRedoStack([]);
        return next;
      });
      setIsDirty(true);
    },
    [],
  );

  const undo = React.useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setSheets((curr) => {
        setRedoStack((r) => [...r, curr]);
        return previous;
      });
      setIsDirty(true);
      return h.slice(0, -1);
    });
  }, []);

  const redo = React.useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setSheets((curr) => {
        setHistory((h) => [...h, curr]);
        return next;
      });
      setIsDirty(true);
      return r.slice(0, -1);
    });
  }, []);

  /** Nạp bộ sheet mới (mở workbook, nhập file): xóa lịch sử. */
  const resetSheets = React.useCallback(
    (next: SpreadsheetSheet[], dirty = false) => {
      setSheets(next);
      setHistory([]);
      setRedoStack([]);
      setIsDirty(dirty);
    },
    [],
  );

  return {
    sheets,
    isDirty,
    setIsDirty,
    canUndo: history.length > 0,
    canRedo: redoStack.length > 0,
    commitSheets,
    undo,
    redo,
    resetSheets,
  };
}
