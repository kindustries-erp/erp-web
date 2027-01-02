import { SpreadsheetShortcut } from "../../../model";

/** Phần của KeyboardEvent mà keymap cần, để test thuần không cần DOM. */
export interface SpreadsheetKeyInput {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

const META_KEYS: Record<string, SpreadsheetShortcut> = {
  s: SpreadsheetShortcut.SAVE,
  z: SpreadsheetShortcut.UNDO,
  y: SpreadsheetShortcut.REDO,
  c: SpreadsheetShortcut.COPY,
  x: SpreadsheetShortcut.CUT,
  d: SpreadsheetShortcut.FILL_DOWN,
  r: SpreadsheetShortcut.FILL_RIGHT,
  b: SpreadsheetShortcut.BOLD,
  i: SpreadsheetShortcut.ITALIC,
  u: SpreadsheetShortcut.UNDERLINE,
  a: SpreadsheetShortcut.SELECT_ALL,
  f: SpreadsheetShortcut.FIND,
  h: SpreadsheetShortcut.REPLACE,
  home: SpreadsheetShortcut.GO_FIRST,
  end: SpreadsheetShortcut.GO_LAST,
  ";": SpreadsheetShortcut.INSERT_TODAY,
  " ": SpreadsheetShortcut.SELECT_COLUMN,
  "-": SpreadsheetShortcut.DELETE_SELECTION,
};

/** Ctrl+Shift+<số>: đọc theo `code` vì Shift đổi `key` thành ký hiệu (!, #, $, %). */
const META_SHIFT_DIGITS: Record<string, SpreadsheetShortcut> = {
  Digit1: SpreadsheetShortcut.FORMAT_NUMBER,
  Digit3: SpreadsheetShortcut.FORMAT_DATE,
  Digit4: SpreadsheetShortcut.FORMAT_CURRENCY,
  Digit5: SpreadsheetShortcut.FORMAT_PERCENT,
  Digit9: SpreadsheetShortcut.UNHIDE_ROWS,
  Digit0: SpreadsheetShortcut.UNHIDE_COLS,
};

/** Ctrl+9 / Ctrl+0: ẩn dòng / cột (Excel). Đọc theo `code`, có `key` dự phòng. */
const META_DIGITS: Record<string, SpreadsheetShortcut> = {
  Digit5: SpreadsheetShortcut.STRIKE,
  Digit9: SpreadsheetShortcut.HIDE_ROWS,
  Digit0: SpreadsheetShortcut.HIDE_COLS,
};

const SHIFT_DIGIT_KEYS: Record<string, string> = {
  "(": "Digit9",
  ")": "Digit0",
};

const META_SHIFT_KEYS: Record<string, SpreadsheetShortcut> = {
  l: SpreadsheetShortcut.TOGGLE_FILTER,
  v: SpreadsheetShortcut.PASTE_VALUES,
  z: SpreadsheetShortcut.REDO,
};

/**
 * Đổi sheet. Chrome và Edge giữ Ctrl+PageUp/PageDown để đổi tab trình duyệt nên nhận cả khi có Shift.
 */
const SHEET_KEYS: Record<string, SpreadsheetShortcut> = {
  pageup: SpreadsheetShortcut.PREV_SHEET,
  pagedown: SpreadsheetShortcut.NEXT_SHEET,
};
/** Alt+mũi tên lên, xuống: như Google Sheets, cho máy không có PageUp/PageDown. */
const ALT_SHEET_KEYS: Record<string, SpreadsheetShortcut> = {
  arrowup: SpreadsheetShortcut.PREV_SHEET,
  arrowdown: SpreadsheetShortcut.NEXT_SHEET,
};

/**
 * Phím tắt clipboard: không preventDefault và không xử lý ở keydown, để trình duyệt phát
 * sự kiện native `copy`/`cut`/`paste` (có `clipboardData`, chạy cả trên origin `http`).
 * Lưới xử lý các sự kiện này trong `useSpreadsheetGridClipboard`.
 */
export const PASSTHROUGH_SHORTCUTS = new Set<SpreadsheetShortcut>([
  SpreadsheetShortcut.COPY,
  SpreadsheetShortcut.CUT,
  SpreadsheetShortcut.PASTE_VALUES,
]);

/** Ánh xạ tổ hợp phím (khi KHÔNG sửa ô) sang phím tắt kiểu Excel; null nếu không phải phím tắt. */
export function resolveSpreadsheetShortcut(
  e: SpreadsheetKeyInput,
): SpreadsheetShortcut | null {
  const meta = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();
  if (e.altKey) {
    if (meta) return null;
    if (e.key === "=") return SpreadsheetShortcut.AUTO_SUM;
    return e.shiftKey ? null : (ALT_SHEET_KEYS[key] ?? null);
  }
  if (!meta) {
    if (e.shiftKey && e.key === "F2") return SpreadsheetShortcut.EDIT_NOTE;
    return e.shiftKey && e.key === " " ? SpreadsheetShortcut.SELECT_ROW : null;
  }
  if (SHEET_KEYS[key]) return SHEET_KEYS[key];
  if (e.shiftKey) {
    if (
      e.code === "Equal" ||
      e.code === "NumpadAdd" ||
      e.key === "+" ||
      e.key === "="
    ) {
      return SpreadsheetShortcut.INSERT_SELECTION;
    }
    const code = e.code || SHIFT_DIGIT_KEYS[e.key];
    const digit = code ? META_SHIFT_DIGITS[code] : undefined;
    return digit ?? META_SHIFT_KEYS[key] ?? null;
  }
  const code = e.code || (/^\d$/.test(e.key) ? `Digit${e.key}` : "");
  if (code === "Minus") return SpreadsheetShortcut.DELETE_SELECTION;
  return META_DIGITS[code] ?? META_KEYS[key] ?? null;
}
