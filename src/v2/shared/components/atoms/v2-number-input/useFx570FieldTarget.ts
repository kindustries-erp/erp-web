import * as React from "react";
import {
  clearFx570Target,
  type Fx570InsertTarget,
  useIsFx570TargetLinked,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";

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

  React.useEffect(() => () => clearFx570Target(targetId), [targetId]);

  return { isLinked, createTarget };
}
