import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import type { V2TableSelectCheckboxProps } from "./V2TableSelectCheckbox.type";

/** Ô chọn dòng/chọn tất cả của bảng: dùng chung cho desktop (header, cell) và mobile (card) */
export const V2TableSelectCheckbox = React.forwardRef<
  HTMLButtonElement,
  V2TableSelectCheckboxProps
>(
  (
    { checked, onCheckedChange, className, disabled, onClick, ...props },
    ref,
  ) => {
    const dataState =
      checked === "indeterminate"
        ? "indeterminate"
        : checked
          ? "checked"
          : "unchecked";

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;
      onCheckedChange(checked !== true, event);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="checkbox"
        aria-checked={checked === "indeterminate" ? "mixed" : checked}
        data-state={dataState}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          "peer inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border border-border bg-surface text-primary-fg shadow-sm",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
          "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
          className,
        )}
        {...props}
      >
        {checked === "indeterminate" ? (
          <Minus className="h-3 w-3 stroke-[2.5]" />
        ) : checked ? (
          <Check className="h-3 w-3 stroke-[2.5]" />
        ) : null}
      </button>
    );
  },
);
V2TableSelectCheckbox.displayName = "V2TableSelectCheckbox";
