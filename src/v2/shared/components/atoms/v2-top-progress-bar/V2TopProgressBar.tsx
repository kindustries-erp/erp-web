import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2TopProgressBarProps,
  V2TopProgressBarTone,
} from "./V2TopProgressBar.type";

export const V2TopProgressBar: React.FC<V2TopProgressBarProps> = ({
  visible = false,
  tone = V2TopProgressBarTone.PRIMARY,
  className,
}) => {
  if (!visible || typeof document === "undefined") return null;

  const isContrast = tone === V2TopProgressBarTone.CONTRAST;

  return createPortal(
    <div
      role="progressbar"
      aria-busy="true"
      data-testid="v2-top-progress-bar"
      data-tone={tone}
      className={cn(
        "fixed top-0 left-0 right-0 h-[3px] z-[99999] overflow-hidden pointer-events-none",
        isContrast ? "bg-foreground/20" : "bg-primary/20",
        className,
      )}
    >
      <div
        className={cn(
          "h-full w-[40%] animate-[v2-top-progress-indeterminate_1.5s_infinite_ease-in-out]",
          isContrast ? "bg-foreground" : "bg-primary",
        )}
      />
    </div>,
    document.body,
  );
};

V2TopProgressBar.displayName = "V2TopProgressBar";
