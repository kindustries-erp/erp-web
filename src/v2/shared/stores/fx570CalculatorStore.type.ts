import type {
  Fx570AngleMode,
  Fx570ErrorCode,
  Fx570HistoryEntry,
} from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Calculator.type";
import type { Fx570Locale } from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Format.util";

export interface Fx570InsertTarget {
  id: string;
  label?: string;
  onInsert: (value: number) => void;
  /** Đưa con trỏ về ô đích sau khi chèn kết quả hoặc thu máy tính. */
  focus?: () => void;
}

export interface V2FloatingCalculatorState {
  expression: string;
  cursorPos: number;
  resultRaw: string | null;
  resultFormatted: string | null;
  errorCode: Fx570ErrorCode | null;
  justEvaluated: boolean;
  angleMode: Fx570AngleMode;
  shiftActive: boolean;
  keypadVisible: boolean;
  historyOpen: boolean;
  focusSeq: number;
  ans: number;
  memory: number;
  history: Fx570HistoryEntry[];
  nextSeq: number;
  activeTarget: Fx570InsertTarget | null;
  /** Vị trí dòng nhật ký đang gọi lại bằng ↑/↓, `null` khi không duyệt. */
  recallIndex: number | null;

  setExpression: (
    expr: string,
    cursorPos?: number,
    locale?: Fx570Locale,
    fromUserInput?: boolean,
  ) => void;
  setCursorPos: (pos: number) => void;
  moveCursor: (delta: number) => void;
  insertAtCursor: (
    text: string,
    cursorOffsetFromEnd?: number,
    locale?: Fx570Locale,
  ) => void;
  deleteAtCursor: (locale?: Fx570Locale) => void;
  clearAll: () => void;
  cycleAngleMode: () => void;
  setAngleMode: (mode: Fx570AngleMode) => void;
  toggleShift: () => void;
  setShiftActive: (active: boolean) => void;
  toggleKeypadVisible: () => void;
  toggleHistoryOpen: () => void;
  setHistoryOpen: (open: boolean) => void;
  requestFocus: () => void;
  evaluateCurrent: (locale?: Fx570Locale) => boolean;
  reuseResult: (entryId: string, locale?: Fx570Locale) => void;
  recalculateEntry: (entryId: string, locale?: Fx570Locale) => void;
  recallHistory: (delta: 1 | -1, locale?: Fx570Locale) => boolean;
  updateEntryNote: (entryId: string, note: string) => void;
  removeEntry: (entryId: string) => void;
  clearHistory: () => void;
  memoryAdd: (locale?: Fx570Locale) => void;
  memorySubtract: (locale?: Fx570Locale) => void;
  memoryRecall: () => void;
  memoryClear: () => void;
  setActiveTarget: (target: Fx570InsertTarget | null) => void;
  clearTargetIfMatch: (id: string) => void;
  applyResultToTarget: (
    locale?: Fx570Locale,
    overrideRawValue?: string,
  ) => boolean;
  resetStore: () => void;
}
