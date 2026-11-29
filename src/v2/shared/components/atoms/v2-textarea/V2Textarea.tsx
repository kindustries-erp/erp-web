import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { getV2FieldStateClasses } from "@/v2/shared/utils/v2FieldState";
import type { V2TextareaProps } from "./V2Textarea.type";

export const V2Textarea = React.forwardRef<
  HTMLTextAreaElement,
  V2TextareaProps
>(
  (
    {
      className,
      rows = 3,
      disabled,
      inactive,
      readOnly,
      tabIndex,
      error,
      ...props
    },
    ref,
  ) => (
    <textarea
      ref={ref}
      rows={rows}
      disabled={disabled}
      readOnly={inactive || readOnly}
      aria-readonly={inactive || readOnly || undefined}
      tabIndex={disabled || inactive ? -1 : tabIndex}
      className={cn(
        "flex min-h-[72px] w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground md:text-sm",
        getV2FieldStateClasses({ disabled, inactive, error }),
        className,
      )}
      {...props}
    />
  ),
);
V2Textarea.displayName = "V2Textarea";
