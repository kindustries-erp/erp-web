import * as React from "react";
import { Progress } from "@/v2/shared/ui/progress";
import { V2_TONE_FILL_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2ProgressSize,
  type V2ProgressProps,
  type V2ProgressTone,
} from "./V2Progress.type";

/** Tone cũ của V2Progress ánh xạ sang tone chung (`v2Tone`). */
const TONE: Record<V2ProgressTone, V2Tone> = {
  primary: V2Tone.PRIMARY,
  emerald: V2Tone.SUCCESS,
  amber: V2Tone.WARNING,
  rose: V2Tone.DANGER,
  neutral: V2Tone.NEUTRAL,
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));

export const V2Progress: React.FC<V2ProgressProps> = ({
  value,
  tone = "primary",
  color,
  label,
  showValue = false,
  size = V2ProgressSize.DEFAULT,
  className,
}) => {
  const known = value !== undefined;
  const percent = known ? Math.round(clamp(value)) : undefined;

  return (
    <div className={cn("flex w-full flex-col gap-1", className)}>
      {(label || (showValue && known)) && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{label}</span>
          {showValue && known && (
            <span className="tabular-nums">{percent}%</span>
          )}
        </div>
      )}
      <Progress
        value={percent ?? 100}
        aria-label={label}
        data-size={size}
        style={
          color
            ? ({ "--v2-progress-color": color } as React.CSSProperties)
            : undefined
        }
        className={cn(
          size === V2ProgressSize.HAIRLINE && "h-[2px] rounded-none bg-border",
        )}
        indicatorClassName={cn(
          color
            ? "bg-[var(--v2-progress-color)]"
            : V2_TONE_FILL_CLASS[TONE[tone]],
          size === V2ProgressSize.HAIRLINE &&
            "duration-150 ease-out motion-reduce:transition-none",
          !known && "animate-pulse",
        )}
      />
    </div>
  );
};
V2Progress.displayName = "V2Progress";
