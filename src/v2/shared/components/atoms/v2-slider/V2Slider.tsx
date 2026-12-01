import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";
import type { V2SliderProps } from "./V2Slider.type";

function clampAndSnap(
  raw: number,
  min: number,
  max: number,
  step: number,
): number {
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.min(max, Math.max(min, raw));
  const stepped = Math.round((clamped - min) / safeStep) * safeStep + min;
  return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
}

/**
 * Thanh trượt kéo/vuốt chuẩn V2 Atomic L1 hỗ trợ mobile swipe và keyboard.
 */
export const V2Slider = React.forwardRef<HTMLDivElement, V2SliderProps>(
  (
    {
      value,
      defaultValue = 0,
      min = 0,
      max = 100,
      step = 1,
      onValueChange,
      disabled = false,
      marks,
      valueText,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "data-testid": dataTestId = "v2-slider",
      className,
    },
    ref,
  ) => {
    const [innerValue, setInnerValue] = React.useState(() =>
      clampAndSnap(defaultValue, min, max, step),
    );
    const [isDragging, setIsDragging] = React.useState(false);
    const trackRef = React.useRef<HTMLDivElement | null>(null);

    const currentValue = clampAndSnap(value ?? innerValue, min, max, step);
    const span = max - min;
    const percent = span > 0 ? ((currentValue - min) / span) * 100 : 0;

    const commitValue = React.useCallback(
      (nextRaw: number) => {
        if (disabled) return;
        const next = clampAndSnap(nextRaw, min, max, step);
        if (value === undefined) {
          setInnerValue(next);
        }
        if (next !== currentValue) {
          onValueChange?.(next);
        }
      },
      [currentValue, disabled, max, min, onValueChange, step, value],
    );

    const resolveValueFromClientX = React.useCallback(
      (clientX: number): number => {
        const el = trackRef.current;
        if (!el || span <= 0) return min;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0) return currentValue;
        const ratio = Math.min(
          1,
          Math.max(0, (clientX - rect.left) / rect.width),
        );
        return min + ratio * span;
      },
      [currentValue, min, span],
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.preventDefault();
      e.currentTarget.focus();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setIsDragging(true);
      commitValue(resolveValueFromClientX(e.clientX));
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging || disabled) return;
      commitValue(resolveValueFromClientX(e.clientX));
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      setIsDragging(false);
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const safeStep = step > 0 ? step : 1;
      let next: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        next = currentValue + safeStep;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        next = currentValue - safeStep;
      } else if (e.key === "Home") {
        next = min;
      } else if (e.key === "End") {
        next = max;
      } else if (e.key === "PageUp") {
        next = currentValue + safeStep * 2;
      } else if (e.key === "PageDown") {
        next = currentValue - safeStep * 2;
      }
      if (next !== null) {
        e.preventDefault();
        commitValue(next);
      }
    };

    return (
      <div
        ref={(node) => {
          trackRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={valueText}
        aria-disabled={disabled}
        data-testid={dataTestId}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative flex min-h-[44px] w-full touch-none select-none items-center rounded-lg px-2",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          V2_DRAWER_FOCUS_RING_CLASS,
          className,
        )}
      >
        <div className="relative h-2 w-full rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full bg-primary",
              !isDragging && "transition-[width] duration-150 ease-out",
            )}
            style={{ width: `${percent}%` }}
          />

          {marks?.map((mark) => {
            const markPct = span > 0 ? ((mark.value - min) / span) * 100 : 0;
            const isPassed = mark.value <= currentValue;
            return (
              <span
                key={mark.value}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors",
                  isPassed ? "bg-primary ring-2 ring-background" : "bg-border",
                )}
                style={{ left: `${markPct}%` }}
              />
            );
          })}

          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center",
              !isDragging && "transition-[left] duration-150 ease-out",
            )}
            style={{ left: `${percent}%` }}
          >
            <span
              className={cn(
                "block h-6 w-6 sm:h-5 sm:w-5 rounded-full border-2 border-primary bg-background shadow-md transition-transform",
                isDragging && "scale-110 ring-4 ring-primary/20",
              )}
            />
          </div>
        </div>
      </div>
    );
  },
);

V2Slider.displayName = "V2Slider";
