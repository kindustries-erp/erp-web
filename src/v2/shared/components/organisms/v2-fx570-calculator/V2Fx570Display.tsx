import * as React from "react";
import { V2Stack, V2Textarea } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { Fx570InsertTarget } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import type { Fx570AngleMode, Fx570ErrorCode } from "./fx570Calculator.type";
import { formatFx570Number } from "./fx570Engine";
import { V2Fx570DisplayResultRow } from "./V2Fx570DisplayResultRow";
import { V2Fx570DisplayToolbar } from "./V2Fx570DisplayToolbar";
import { V2Fx570TargetBar } from "./V2Fx570TargetBar";

export interface V2Fx570DisplayProps {
  inputRef: React.RefObject<HTMLTextAreaElement>;
  expression: string;
  cursorPos: number;
  resultRaw: string | null;
  resultFormatted: string | null;
  previewFormatted: string | null;
  errorCode: Fx570ErrorCode | null;
  justEvaluated: boolean;
  angleMode: Fx570AngleMode;
  shiftActive: boolean;
  keypadVisible: boolean;
  historyOpen: boolean;
  historyCount: number;
  ans: number;
  memory: number;
  copiedResult: boolean;
  activeTarget: Fx570InsertTarget | null;
  insertedToTarget: boolean;
  onChangeExpression: (value: string, cursorPos: number) => void;
  onSyncCursor: (cursorPos: number) => void;
  onCycleAngleMode: () => void;
  onToggleKeypad: () => void;
  onToggleHistory: () => void;
  onCopyResult: () => void;
  onEvaluate: () => void;
  onInsertToTarget: () => void;
  /** Ctrl/Cmd+Enter: chèn kết quả rồi đưa con trỏ về ô đích. */
  onInsertAndReturn: () => void;
  /** ↑/↓: gọi lại phép tính; trả `false` thì phím mũi tên di chuyển con trỏ như thường. */
  onRecallHistory: (delta: 1 | -1) => boolean;
  onClearTarget: () => void;
}

export const V2Fx570Display: React.FC<V2Fx570DisplayProps> = ({
  inputRef,
  expression,
  cursorPos,
  resultRaw,
  resultFormatted,
  previewFormatted,
  errorCode,
  justEvaluated,
  angleMode,
  shiftActive,
  keypadVisible,
  historyOpen,
  historyCount,
  ans,
  memory,
  copiedResult,
  activeTarget,
  insertedToTarget,
  onChangeExpression,
  onSyncCursor,
  onCycleAngleMode,
  onToggleKeypad,
  onToggleHistory,
  onCopyResult,
  onEvaluate,
  onInsertToTarget,
  onInsertAndReturn,
  onRecallHistory,
  onClearTarget,
}) => {
  const { t, locale } = useV2Translation();
  const formattedAns = React.useMemo(
    () => formatFx570Number(ans, locale).formattedValue,
    [ans, locale],
  );
  const canCopy = Boolean(
    (justEvaluated && resultRaw !== null) || previewFormatted !== null,
  );

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || document.activeElement !== el) return;
    // Vùng đang bôi chọn (Ctrl+A, Shift+mũi tên) bắt đầu đúng chỗ này thì giữ nguyên
    if (el.selectionStart === cursorPos) return;
    el.setSelectionRange(cursorPos, cursorPos);
  }, [cursorPos, expression, inputRef]);

  return (
    <V2Stack className="rounded-lg bg-muted px-2.5 py-2 shrink-0 gap-1.5 border border-item-border-subtle">
      <V2Fx570DisplayToolbar
        angleMode={angleMode}
        shiftActive={shiftActive}
        keypadVisible={keypadVisible}
        historyOpen={historyOpen}
        historyCount={historyCount}
        memory={memory}
        formattedAns={formattedAns}
        canCopy={canCopy}
        copiedResult={copiedResult}
        onCycleAngleMode={onCycleAngleMode}
        onToggleKeypad={onToggleKeypad}
        onToggleHistory={onToggleHistory}
        onCopyResult={onCopyResult}
      />

      <V2Textarea
        ref={inputRef}
        rows={3}
        value={expression}
        data-testid="fx570-expression-input"
        onChange={(e) =>
          onChangeExpression(
            e.target.value,
            e.target.selectionStart ?? e.target.value.length,
          )
        }
        onSelect={(e) => {
          const target = e.currentTarget;
          onSyncCursor(target.selectionStart ?? target.value.length);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && activeTarget) {
            e.preventDefault();
            onInsertAndReturn();
            return;
          }
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onEvaluate();
            return;
          }
          const isArrow = e.key === "ArrowUp" || e.key === "ArrowDown";
          const hasModifier = e.shiftKey || e.altKey || e.ctrlKey || e.metaKey;
          if (!isArrow || hasModifier) return;
          if (onRecallHistory(e.key === "ArrowUp" ? -1 : 1)) e.preventDefault();
        }}
        placeholder={t(
          "v2.fx570Calculator.placeholder",
          "Nhập biểu thức hoặc bấm phím... (Enter = tính)",
        )}
        className="min-h-[60px] resize-none bg-surface border-item-border-subtle px-2.5 py-1.5 font-mono text-sm leading-snug"
      />

      <V2Fx570DisplayResultRow
        errorCode={errorCode}
        justEvaluated={justEvaluated}
        resultFormatted={resultFormatted}
        previewFormatted={previewFormatted}
      />

      {activeTarget && (
        <V2Fx570TargetBar
          target={activeTarget}
          canInsert={canCopy}
          inserted={insertedToTarget}
          onInsert={onInsertToTarget}
          onClearTarget={onClearTarget}
        />
      )}
    </V2Stack>
  );
};
