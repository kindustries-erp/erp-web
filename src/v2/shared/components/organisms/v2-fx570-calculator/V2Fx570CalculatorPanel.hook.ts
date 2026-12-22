import * as React from "react";
import { copyTextToClipboard } from "@/v2/shared/components/atoms/v2-copy-button/V2CopyButton.helper";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { syncFx570MiniViewWidth } from "@/v2/shared/utils/fx570Launcher";
import { dispatchFx570KeyAction } from "./fx570ActionDispatch.util";
import { evaluateFx570Expression } from "./fx570Engine";
import type { Fx570KeyDef } from "./fx570Keypad.config";

export function useV2Fx570CalculatorPanel() {
  const { locale } = useV2Translation();
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const insertTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [copiedResult, setCopiedResult] = React.useState(false);
  const [insertedToTarget, setInsertedToTarget] = React.useState(false);

  const expression = useV2FloatingCalculatorStore((s) => s.expression);
  const cursorPos = useV2FloatingCalculatorStore((s) => s.cursorPos);
  const resultRaw = useV2FloatingCalculatorStore((s) => s.resultRaw);
  const resultFormatted = useV2FloatingCalculatorStore(
    (s) => s.resultFormatted,
  );
  const errorCode = useV2FloatingCalculatorStore((s) => s.errorCode);
  const justEvaluated = useV2FloatingCalculatorStore((s) => s.justEvaluated);
  const angleMode = useV2FloatingCalculatorStore((s) => s.angleMode);
  const shiftActive = useV2FloatingCalculatorStore((s) => s.shiftActive);
  const keypadVisible = useV2FloatingCalculatorStore((s) => s.keypadVisible);
  const historyOpen = useV2FloatingCalculatorStore((s) => s.historyOpen);
  const focusSeq = useV2FloatingCalculatorStore((s) => s.focusSeq);
  const ans = useV2FloatingCalculatorStore((s) => s.ans);
  const memory = useV2FloatingCalculatorStore((s) => s.memory);
  const history = useV2FloatingCalculatorStore((s) => s.history);
  const activeTarget = useV2FloatingCalculatorStore((s) => s.activeTarget);

  const storeActions = useV2FloatingCalculatorStore.getState;

  const focusInput = React.useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const pos = useV2FloatingCalculatorStore.getState().cursorPos;
    const clamped = Math.max(0, Math.min(pos, el.value.length));
    el.setSelectionRange(clamped, clamped);
  }, []);

  // Auto-focus when calculator mounts or focusSeq increments (Footer / Ctrl+K / Restore)
  React.useEffect(() => {
    const rafId = requestAnimationFrame(() => focusInput());
    const timerId = setTimeout(() => focusInput(), 60);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [focusSeq, focusInput]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (insertTimerRef.current) clearTimeout(insertTimerRef.current);
    };
  }, []);

  const previewEval = React.useMemo(() => {
    if (justEvaluated || !expression.trim()) return null;
    const res = evaluateFx570Expression(expression, {
      angleMode,
      ans,
      memory,
      locale,
    });
    return res.ok ? res : null;
  }, [justEvaluated, expression, angleMode, ans, memory, locale]);

  const handleChangeExpression = React.useCallback(
    (val: string, cursor: number) => {
      storeActions().setExpression(val, cursor, locale, true);
    },
    [storeActions, locale],
  );

  const handleToggleHistory = React.useCallback(() => {
    const nextOpen = !historyOpen;
    storeActions().toggleHistoryOpen();
    syncFx570MiniViewWidth(nextOpen);
  }, [historyOpen, storeActions]);

  const handleEvaluate = React.useCallback(() => {
    storeActions().evaluateCurrent(locale);
  }, [storeActions, locale]);

  const handleCopyResult = React.useCallback(() => {
    const rawToCopy =
      justEvaluated && resultRaw !== null ? resultRaw : previewEval?.rawValue;
    if (!rawToCopy) return;
    void copyTextToClipboard(rawToCopy).then((ok) => {
      if (!ok) return;
      setCopiedResult(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedResult(false), 1200);
    });
  }, [justEvaluated, resultRaw, previewEval]);

  const handleInsertToTarget = React.useCallback(
    (overrideRawValue?: string) => {
      const ok = storeActions().applyResultToTarget(locale, overrideRawValue);
      if (!ok) return;
      setInsertedToTarget(true);
      if (insertTimerRef.current) clearTimeout(insertTimerRef.current);
      insertTimerRef.current = setTimeout(
        () => setInsertedToTarget(false),
        1200,
      );
    },
    [storeActions, locale],
  );

  const handleClearTarget = React.useCallback(() => {
    storeActions().setActiveTarget(null);
  }, [storeActions]);

  const handlePressKey = React.useCallback(
    (keyDef: Fx570KeyDef) => {
      const action =
        shiftActive && keyDef.shiftAction ? keyDef.shiftAction : keyDef.action;
      const a = storeActions();
      dispatchFx570KeyAction(action, {
        locale,
        insertAtCursor: a.insertAtCursor,
        toggleShift: a.toggleShift,
        cycleAngleMode: a.cycleAngleMode,
        setShiftActive: a.setShiftActive,
        deleteAtCursor: a.deleteAtCursor,
        clearAll: a.clearAll,
        evaluateCurrent: a.evaluateCurrent,
        moveCursor: a.moveCursor,
        memoryAdd: a.memoryAdd,
        memorySubtract: a.memorySubtract,
        memoryRecall: a.memoryRecall,
        memoryClear: a.memoryClear,
      });
      inputRef.current?.focus({ preventScroll: true });
    },
    [shiftActive, locale, storeActions],
  );

  const handleReuseResult = React.useCallback(
    (id: string) => {
      storeActions().reuseResult(id, locale);
      inputRef.current?.focus({ preventScroll: true });
    },
    [storeActions, locale],
  );

  const handleRecalculateEntry = React.useCallback(
    (id: string) => {
      storeActions().recalculateEntry(id, locale);
      inputRef.current?.focus({ preventScroll: true });
    },
    [storeActions, locale],
  );

  const staticActions = storeActions();

  return {
    inputRef,
    expression,
    cursorPos,
    resultRaw,
    resultFormatted,
    previewFormatted: previewEval?.formattedValue ?? null,
    errorCode,
    justEvaluated,
    angleMode,
    shiftActive,
    keypadVisible,
    historyOpen,
    ans,
    memory,
    history,
    copiedResult,
    activeTarget,
    insertedToTarget,
    handleChangeExpression,
    setCursorPos: staticActions.setCursorPos,
    cycleAngleMode: staticActions.cycleAngleMode,
    toggleKeypadVisible: staticActions.toggleKeypadVisible,
    handleToggleHistory,
    handleEvaluate,
    handleCopyResult,
    handleInsertToTarget,
    handleClearTarget,
    handlePressKey,
    handleReuseResult,
    handleRecalculateEntry,
    updateEntryNote: staticActions.updateEntryNote,
    removeEntry: staticActions.removeEntry,
    clearHistory: staticActions.clearHistory,
  };
}
