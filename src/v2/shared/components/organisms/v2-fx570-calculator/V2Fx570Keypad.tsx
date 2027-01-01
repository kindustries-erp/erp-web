import * as React from "react";
import {
  V2Button,
  V2Divider,
  V2Stack,
  V2Text,
} from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import {
  FX570_NUMPAD_ROWS,
  FX570_SCIENTIFIC_ROWS,
  type Fx570KeyDef,
  type Fx570KeyTone,
} from "./fx570Keypad.config";

export interface V2Fx570KeypadProps {
  shiftActive: boolean;
  onPressKey: (keyDef: Fx570KeyDef) => void;
}

const TONE_CLASS_MAP: Record<Fx570KeyTone, string> = {
  shift: "bg-warn-bg text-warn-fg hover:bg-warn-fg/15 border-0 shadow-none",
  sci: "bg-muted text-foreground hover:bg-surface-hover border-0 shadow-none",
  num: "bg-surface text-foreground hover:bg-surface-hover border border-item-border-subtle shadow-2xs font-semibold",
  op: "bg-muted text-foreground hover:bg-surface-hover border-0 shadow-none font-semibold",
  danger:
    "bg-destructive/15 text-destructive hover:bg-destructive/25 border-0 shadow-none font-semibold",
  primary: "font-bold shadow-xs",
};

export const V2Fx570Keypad: React.FC<V2Fx570KeypadProps> = ({
  shiftActive,
  onPressKey,
}) => {
  const renderKey = (keyDef: Fx570KeyDef, compact: boolean) => {
    const isShiftKey = keyDef.id === "shift";
    const activeShift = shiftActive && Boolean(keyDef.shiftLabel);

    return (
      <V2Button
        key={keyDef.id}
        type="button"
        variant={keyDef.tone === "primary" ? "primary" : "secondary"}
        size="xs"
        data-testid={`fx570-key-${keyDef.id}`}
        onClick={() => onPressKey(keyDef)}
        className={cn(
          "relative flex flex-col items-center justify-center gap-0 rounded-md transition-colors select-none",
          compact ? "h-full px-0.5 text-sm" : "h-full px-1 text-base",
          TONE_CLASS_MAP[keyDef.tone],
          isShiftKey &&
            shiftActive &&
            "ring-1 ring-warn-fg bg-warn-fg/20 font-bold",
        )}
      >
        {keyDef.shiftLabel && (
          <V2Text
            as="span"
            variant="caption"
            className={cn(
              "text-[11px] leading-none font-mono",
              activeShift ? "text-warn-fg font-bold" : "text-warn-fg/75",
            )}
          >
            {keyDef.shiftLabel}
          </V2Text>
        )}
        <V2Text
          as="span"
          variant="caption"
          className={cn(
            "leading-tight font-mono text-inherit",
            compact ? "text-sm" : "text-base",
            activeShift && "opacity-75",
          )}
        >
          {activeShift && keyDef.shiftLabel ? keyDef.shiftLabel : keyDef.label}
        </V2Text>
      </V2Button>
    );
  };

  return (
    <V2Stack
      data-testid="fx570-keypad"
      className="grow shrink-0 basis-[329px] md:basis-[257px] max-h-[400px] gap-1.5 select-none"
    >
      <div className="flex flex-col flex-[128] gap-1">
        {FX570_SCIENTIFIC_ROWS.map((row, idx) => (
          <div
            key={idx}
            className="grid grid-cols-6 gap-1 flex-1 min-h-10 md:min-h-8"
          >
            {row.map((keyDef) => renderKey(keyDef, true))}
          </div>
        ))}
      </div>

      <V2Divider orientation="horizontal" />

      <div className="flex flex-col flex-[188] gap-1">
        {FX570_NUMPAD_ROWS.map((row, idx) => (
          <div
            key={idx}
            className="grid grid-cols-5 gap-1 flex-1 min-h-11 md:min-h-8"
          >
            {row.map((keyDef) => renderKey(keyDef, false))}
          </div>
        ))}
      </div>
    </V2Stack>
  );
};
