import * as React from "react";

const DEFAULT_MIN_SPIN_MS = 600;

/**
 * Giữ trạng thái xoay tối thiểu `minDurationMs` sau mỗi lần `active` bật hoặc `trigger()`,
 * để nút Làm mới luôn có animation xoay rõ ràng ngay cả khi API trả về rất nhanh.
 */
export function useMinimumSpin(
  active: boolean,
  minDurationMs = DEFAULT_MIN_SPIN_MS,
) {
  const [holding, setHolding] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const startHold = React.useCallback(() => {
    setHolding(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
    }, minDurationMs);
  }, [minDurationMs]);

  React.useEffect(() => {
    if (active) startHold();
  }, [active, startHold]);

  React.useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return {
    spinning: active || holding,
    trigger: startHold,
  };
}
