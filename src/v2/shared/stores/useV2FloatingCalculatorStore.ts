import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Fx570AngleMode,
  Fx570ErrorCode,
  Fx570HistoryEntry,
} from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Calculator.type";
import { evaluateFx570Expression } from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Engine";
import {
  formatFx570ExpressionWithCursor,
  type Fx570Locale,
  getFx570Separators,
} from "@/v2/shared/components/organisms/v2-fx570-calculator/fx570Format.util";

export const V2_FX570_STORAGE_KEY = "v2_fx570_calculator_v1";
const MAX_HISTORY_ENTRIES = 100;

const BINARY_OR_POSTFIX_START = /^\s*(?:[+\-*/×÷^!%]|²|³|⁻¹|nCr|nPr)/;

function clampCursor(pos: number, length: number): number {
  return Math.max(0, Math.min(pos, length));
}

export interface Fx570InsertTarget {
  id: string;
  label?: string;
  onInsert: (value: number) => void;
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

const INITIAL_DATA = {
  expression: "",
  cursorPos: 0,
  resultRaw: null as string | null,
  resultFormatted: null as string | null,
  errorCode: null as Fx570ErrorCode | null,
  justEvaluated: false,
  angleMode: "DEG" as Fx570AngleMode,
  shiftActive: false,
  keypadVisible: true,
  historyOpen: false,
  focusSeq: 0,
  ans: 0,
  memory: 0,
  history: [] as Fx570HistoryEntry[],
  nextSeq: 1,
  activeTarget: null as Fx570InsertTarget | null,
};

export const useV2FloatingCalculatorStore = create<V2FloatingCalculatorState>()(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,

      setExpression: (expr, cursorPos, locale = "vi", fromUserInput = false) =>
        set((s) => {
          const prev = s.expression;
          let working = expr;
          let workingCursor = clampCursor(
            cursorPos ?? expr.length,
            expr.length,
          );

          // Smart Backspace across thousand separator (`10.000` -> `1.000`)
          const { thousand } = getFx570Separators(locale);
          if (
            fromUserInput &&
            prev.length === expr.length + 1 &&
            prev[workingCursor] === thousand &&
            workingCursor > 0
          ) {
            working =
              working.slice(0, workingCursor - 1) +
              working.slice(workingCursor);
            workingCursor -= 1;
          }

          const formatted = formatFx570ExpressionWithCursor(
            working,
            workingCursor,
            locale,
            fromUserInput ? prev : undefined,
          );

          return {
            expression: formatted.expression,
            cursorPos: formatted.cursorPos,
            errorCode: null,
            justEvaluated: false,
          };
        }),

      setCursorPos: (pos) =>
        set((s) => ({ cursorPos: clampCursor(pos, s.expression.length) })),

      moveCursor: (delta) =>
        set((s) => ({
          cursorPos: clampCursor(s.cursorPos + delta, s.expression.length),
        })),

      insertAtCursor: (text, cursorOffsetFromEnd = 0, locale = "vi") =>
        set((s) => {
          let base = s.expression;
          let pos = clampCursor(s.cursorPos, base.length);
          const { decimal } = getFx570Separators(locale);
          const resolvedText = text === "." && decimal === "," ? "," : text;

          if (s.justEvaluated) {
            if (BINARY_OR_POSTFIX_START.test(resolvedText)) {
              base = "Ans";
              pos = base.length;
            } else {
              base = "";
              pos = 0;
            }
          }

          const nextExpr = base.slice(0, pos) + resolvedText + base.slice(pos);
          const rawNextPos = clampCursor(
            pos + resolvedText.length + cursorOffsetFromEnd,
            nextExpr.length,
          );
          const formatted = formatFx570ExpressionWithCursor(
            nextExpr,
            rawNextPos,
            locale,
            undefined,
            true,
          );

          return {
            expression: formatted.expression,
            cursorPos: formatted.cursorPos,
            errorCode: null,
            justEvaluated: false,
            shiftActive: false,
          };
        }),

      deleteAtCursor: (locale = "vi") =>
        set((s) => {
          if (s.justEvaluated) {
            return {
              expression: "",
              cursorPos: 0,
              resultRaw: null,
              resultFormatted: null,
              errorCode: null,
              justEvaluated: false,
            };
          }
          const pos = clampCursor(s.cursorPos, s.expression.length);
          if (pos === 0) return s;

          const { thousand } = getFx570Separators(locale);
          const deleteCount =
            pos >= 2 && s.expression[pos - 1] === thousand ? 2 : 1;
          const nextExpr =
            s.expression.slice(0, pos - deleteCount) + s.expression.slice(pos);
          const formatted = formatFx570ExpressionWithCursor(
            nextExpr,
            pos - deleteCount,
            locale,
            undefined,
            true,
          );
          return {
            expression: formatted.expression,
            cursorPos: formatted.cursorPos,
            errorCode: null,
          };
        }),

      clearAll: () =>
        set({
          expression: "",
          cursorPos: 0,
          resultRaw: null,
          resultFormatted: null,
          errorCode: null,
          justEvaluated: false,
          shiftActive: false,
        }),

      cycleAngleMode: () =>
        set((s) => {
          const next: Fx570AngleMode =
            s.angleMode === "DEG"
              ? "RAD"
              : s.angleMode === "RAD"
                ? "GRAD"
                : "DEG";
          return { angleMode: next };
        }),

      setAngleMode: (angleMode) => set({ angleMode }),

      toggleShift: () => set((s) => ({ shiftActive: !s.shiftActive })),

      setShiftActive: (shiftActive) => set({ shiftActive }),

      toggleKeypadVisible: () =>
        set((s) => ({ keypadVisible: !s.keypadVisible })),

      toggleHistoryOpen: () => set((s) => ({ historyOpen: !s.historyOpen })),

      setHistoryOpen: (historyOpen) => set({ historyOpen }),

      requestFocus: () => set((s) => ({ focusSeq: s.focusSeq + 1 })),

      evaluateCurrent: (locale = "vi") => {
        const s = get();
        if (!s.expression.trim()) return false;
        const res = evaluateFx570Expression(s.expression, {
          angleMode: s.angleMode,
          ans: s.ans,
          memory: s.memory,
          locale,
        });
        if (!res.ok) {
          set({ errorCode: res.errorCode, shiftActive: false });
          return false;
        }

        const entry: Fx570HistoryEntry = {
          id: `fx-${Date.now()}-${s.nextSeq}`,
          seq: s.nextSeq,
          expression: res.expression,
          rawValue: res.rawValue,
          formattedValue: res.formattedValue,
          angleMode: s.angleMode,
          createdAt: Date.now(),
        };

        const nextHistory = [...s.history, entry].slice(-MAX_HISTORY_ENTRIES);
        set({
          resultRaw: res.rawValue,
          resultFormatted: res.formattedValue,
          errorCode: null,
          justEvaluated: true,
          shiftActive: false,
          ans: res.value,
          history: nextHistory,
          nextSeq: s.nextSeq + 1,
        });
        return true;
      },

      reuseResult: (entryId, locale = "vi") => {
        const s = get();
        const entry = s.history.find((item) => item.id === entryId);
        if (!entry) return;
        const localizedRaw = formatFx570ExpressionWithCursor(
          entry.rawValue,
          entry.rawValue.length,
          locale,
        ).expression;
        s.insertAtCursor(localizedRaw, 0, locale);
        s.requestFocus();
      },

      recalculateEntry: (entryId, locale = "vi") => {
        const s = get();
        const entry = s.history.find((item) => item.id === entryId);
        if (!entry) return;
        const formatted = formatFx570ExpressionWithCursor(
          entry.expression,
          entry.expression.length,
          locale,
        );
        set({
          expression: formatted.expression,
          cursorPos: formatted.cursorPos,
          angleMode: entry.angleMode,
          resultRaw: null,
          resultFormatted: null,
          errorCode: null,
          justEvaluated: false,
          shiftActive: false,
          focusSeq: s.focusSeq + 1,
        });
      },

      updateEntryNote: (entryId, note) =>
        set((s) => ({
          history: s.history.map((item) =>
            item.id === entryId
              ? { ...item, note: note.trim() || undefined }
              : item,
          ),
        })),

      removeEntry: (entryId) =>
        set((s) => ({
          history: s.history.filter((item) => item.id !== entryId),
        })),

      clearHistory: () => set({ history: [], nextSeq: 1 }),

      memoryAdd: (locale = "vi") => {
        const s = get();
        if (s.justEvaluated && s.resultRaw !== null) {
          set({ memory: s.memory + Number(s.resultRaw), shiftActive: false });
          return;
        }
        if (!s.expression.trim()) return;
        const res = evaluateFx570Expression(s.expression, {
          angleMode: s.angleMode,
          ans: s.ans,
          memory: s.memory,
          locale,
        });
        if (res.ok) {
          set({
            memory: s.memory + res.value,
            justEvaluated: true,
            shiftActive: false,
          });
        }
      },

      memorySubtract: (locale = "vi") => {
        const s = get();
        if (s.justEvaluated && s.resultRaw !== null) {
          set({ memory: s.memory - Number(s.resultRaw), shiftActive: false });
          return;
        }
        if (!s.expression.trim()) return;
        const res = evaluateFx570Expression(s.expression, {
          angleMode: s.angleMode,
          ans: s.ans,
          memory: s.memory,
          locale,
        });
        if (res.ok) {
          set({
            memory: s.memory - res.value,
            justEvaluated: true,
            shiftActive: false,
          });
        }
      },

      memoryRecall: () => get().insertAtCursor("M"),

      memoryClear: () => set({ memory: 0, shiftActive: false }),

      setActiveTarget: (activeTarget) => set({ activeTarget }),

      clearTargetIfMatch: (id) =>
        set((s) => (s.activeTarget?.id === id ? { activeTarget: null } : s)),

      applyResultToTarget: (locale = "vi", overrideRawValue) => {
        const target = get().activeTarget;
        if (!target) return false;

        if (overrideRawValue !== undefined) {
          const parsed = Number(overrideRawValue);
          if (!Number.isFinite(parsed)) return false;
          target.onInsert(parsed);
          return true;
        }

        const current = get();
        if (current.justEvaluated && current.resultRaw !== null) {
          const parsed = Number(current.resultRaw);
          if (!Number.isFinite(parsed)) return false;
          target.onInsert(parsed);
          return true;
        }

        if (!current.evaluateCurrent(locale)) return false;
        const nextRaw = get().resultRaw;
        const parsed = nextRaw !== null ? Number(nextRaw) : NaN;
        if (!Number.isFinite(parsed)) return false;
        target.onInsert(parsed);
        return true;
      },

      resetStore: () => set({ ...INITIAL_DATA }),
    }),
    {
      name: V2_FX570_STORAGE_KEY,
      partialize: (state) => ({
        angleMode: state.angleMode,
        keypadVisible: state.keypadVisible,
        historyOpen: state.historyOpen,
        ans: state.ans,
        memory: state.memory,
        history: state.history,
        nextSeq: state.nextSeq,
      }),
    },
  ),
);
