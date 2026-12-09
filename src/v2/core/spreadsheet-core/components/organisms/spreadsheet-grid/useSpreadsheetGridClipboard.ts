import * as React from "react";
import { SpreadsheetShortcut } from "../../../model";
import {
  resolveSpreadsheetShortcut,
  type SpreadsheetKeyInput,
} from "./spreadsheetKeymap.helper";

export interface UseSpreadsheetGridClipboardParams {
  editingAddr: string | null;
  /** Ctrl+C/X: chuỗi TSV của vùng đang chọn (hook clipboard ghi lại để dán công thức có dời tham chiếu). */
  onCopyText: () => string;
  /** Ctrl+X: xóa vùng sau khi đã ghi vào clipboard. */
  onCutDone: () => void;
  onPasteText: (text: string) => void;
  /** Ctrl+Shift+V: dán chỉ giá trị (không chép công thức/định dạng nguồn). */
  onPasteValues?: (text: string) => void;
}

/** Sự kiện đến từ ô nhập (editor ô, ô tìm trong bộ lọc...) thì để trình duyệt xử lý văn bản. */
function fromTextInput(e: React.ClipboardEvent<HTMLElement>): boolean {
  const target = e.target as HTMLElement | null;
  return Boolean(target?.closest?.("input, textarea, [contenteditable=true]"));
}

/**
 * Copy / cut / paste của lưới qua sự kiện native `copy`/`cut`/`paste` (có `clipboardData`).
 * Không dùng `navigator.clipboard` vì API này không có trên origin `http` (IP LAN, domain
 * không TLS); sự kiện native thì trình duyệt luôn phát khi div lưới đang focus.
 */
export function useSpreadsheetGridClipboard(
  params: UseSpreadsheetGridClipboardParams,
) {
  const { editingAddr, onCopyText, onCutDone, onPasteText, onPasteValues } =
    params;
  const pasteValuesRef = React.useRef(false);

  /** Ctrl+Shift+V gài cờ cho sự kiện `paste` kế tiếp; bấm phím khác thì hủy cờ. */
  const trackKey = React.useCallback(
    (e: SpreadsheetKeyInput) => {
      const armed =
        Boolean(onPasteValues) &&
        resolveSpreadsheetShortcut(e) === SpreadsheetShortcut.PASTE_VALUES;
      pasteValuesRef.current = armed;
    },
    [onPasteValues],
  );

  const writeSelection = (e: React.ClipboardEvent<HTMLElement>): boolean => {
    if (editingAddr || fromTextInput(e) || !e.clipboardData) return false;
    e.preventDefault();
    e.clipboardData.setData("text/plain", onCopyText());
    return true;
  };

  const handleCopy = (e: React.ClipboardEvent<HTMLElement>) => {
    writeSelection(e);
  };

  const handleCut = (e: React.ClipboardEvent<HTMLElement>) => {
    if (writeSelection(e)) onCutDone();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLElement>) => {
    if (editingAddr || fromTextInput(e)) return;
    const valuesOnly = pasteValuesRef.current;
    pasteValuesRef.current = false;
    const text = e.clipboardData?.getData("text/plain");
    if (text === undefined || text === "") return;
    e.preventDefault();
    (valuesOnly && onPasteValues ? onPasteValues : onPasteText)(text);
  };

  return { trackKey, handleCopy, handleCut, handlePaste };
}
