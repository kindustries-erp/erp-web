import * as React from "react";
import {
  clearFx570Target,
  FX570_SLOTS,
  type Fx570InsertTarget,
  type Fx570Slot,
  getFx570Store,
  linkFx570Target,
  useIsFx570TargetLinked,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";

/**
 * V2Modal dựng lại nội dung khi máy tính mở hoặc thu (Radix đổi chế độ modal), ô số bị tháo rồi gắn mới.
 * Ô cũ để lại liên kết ở đây, ô mới cùng vị trí trong hộp thoại nhận lại.
 */
interface TargetHandoff {
  fieldKey: string;
  slot: Fx570Slot;
  hadFocus: boolean;
}
const HANDOFF_WINDOW_MS = 200;
let handoff: TargetHandoff | null = null;

function getFieldKey(input: HTMLInputElement | null): string | null {
  const dialog = input?.closest('[role="dialog"]');
  if (!input || !dialog) return null;
  const index = Array.from(dialog.querySelectorAll("input")).indexOf(input);
  return `${index}:${input.getAttribute("aria-label") ?? ""}`;
}

interface UseFx570FieldTargetOptions {
  inputRef: React.RefObject<HTMLInputElement | null>;
  enabled: boolean;
  label?: string;
  onInsert: (value: number) => void;
}

/** Ô số làm đích của máy tính fx-570ES: trạng thái gắn, tạo đích, gỡ khi ô bị tháo. */
export function useFx570FieldTarget({
  inputRef,
  enabled,
  label,
  onInsert,
}: UseFx570FieldTargetOptions) {
  const targetId = React.useId();
  const isLinked = useIsFx570TargetLinked(targetId);
  const latest = React.useRef({ label, onInsert });
  latest.current = { label, onInsert };

  const createTarget = React.useCallback(
    (): Fx570InsertTarget => ({
      id: targetId,
      label: latest.current.label,
      focus: () => inputRef.current?.focus({ preventScroll: true }),
      onInsert: (value) => latest.current.onInsert(value),
    }),
    [targetId, inputRef],
  );

  React.useEffect(() => {
    if (!enabled) clearFx570Target(targetId);
  }, [enabled, targetId]);

  // Layout effect: lúc dọn ô còn nằm trong DOM nên còn biết vị trí và con trỏ.
  React.useLayoutEffect(
    () => () => {
      const slot = FX570_SLOTS.find(
        (s) => getFx570Store(s).getState().activeTarget?.id === targetId,
      );
      if (!slot) return;
      const input = inputRef.current;
      const fieldKey = getFieldKey(input);
      if (fieldKey) {
        const left = {
          fieldKey,
          slot,
          hadFocus: document.activeElement === input,
        };
        handoff = left;
        setTimeout(() => {
          if (handoff === left) handoff = null;
        }, HANDOFF_WINDOW_MS);
      }
      clearFx570Target(targetId);
    },
    [targetId, inputRef],
  );

  React.useEffect(() => {
    if (!enabled || !handoff) return;
    if (handoff.fieldKey !== getFieldKey(inputRef.current)) return;
    const { slot, hadFocus } = handoff;
    handoff = null;
    linkFx570Target(slot, createTarget());
    if (!hadFocus) return;
    // Sau khi hộp thoại tự đặt con trỏ vào ô đầu tiên
    // (không hủy khi dọn effect: StrictMode chạy effect hai lần sẽ làm mất lượt này)
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  }, [enabled, inputRef, createTarget]);

  return { isLinked, createTarget };
}
