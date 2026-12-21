import type { Fx570Locale } from "./fx570Format.util";
import type { Fx570KeyAction } from "./fx570Keypad.config";

export interface Fx570ActionDispatchHandlers {
  locale: Fx570Locale;
  insertAtCursor: (
    text: string,
    cursorOffsetFromEnd?: number,
    locale?: Fx570Locale,
  ) => void;
  toggleShift: () => void;
  cycleAngleMode: () => void;
  setShiftActive: (active: boolean) => void;
  deleteAtCursor: (locale?: Fx570Locale) => void;
  clearAll: () => void;
  evaluateCurrent: (locale?: Fx570Locale) => boolean;
  moveCursor: (delta: number) => void;
  memoryAdd: (locale?: Fx570Locale) => void;
  memorySubtract: (locale?: Fx570Locale) => void;
  memoryRecall: () => void;
  memoryClear: () => void;
}

/** Điều phối hành động từ một phím trên bàn phím fx-570ES tới store */
export function dispatchFx570KeyAction(
  action: Fx570KeyAction,
  h: Fx570ActionDispatchHandlers,
): void {
  switch (action.type) {
    case "insert":
      h.insertAtCursor(action.text, action.cursorOffsetFromEnd ?? 0, h.locale);
      break;
    case "shift":
      h.toggleShift();
      break;
    case "mode":
      h.cycleAngleMode();
      h.setShiftActive(false);
      break;
    case "delete":
      h.deleteAtCursor(h.locale);
      break;
    case "clear":
      h.clearAll();
      break;
    case "evaluate":
      h.evaluateCurrent(h.locale);
      break;
    case "cursorLeft":
      h.moveCursor(-1);
      h.setShiftActive(false);
      break;
    case "cursorRight":
      h.moveCursor(1);
      h.setShiftActive(false);
      break;
    case "memoryAdd":
      h.memoryAdd(h.locale);
      break;
    case "memorySub":
      h.memorySubtract(h.locale);
      break;
    case "memoryRecall":
      h.memoryRecall();
      break;
    case "memoryClear":
      h.memoryClear();
      break;
  }
}
