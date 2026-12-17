import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { X } from "@/v2/shared/components/atoms/v2-icon/icons";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { cn } from "@/v2/shared/utils/cn";
import { getV2FieldStateClasses } from "@/v2/shared/utils/v2FieldState";
import type { V2InputProps, V2InputSize } from "./V2Input.type";

const SIZE_STYLES: Record<
  V2InputSize,
  {
    height: string;
    text: string;
    plDefault: string;
    plIcon: string;
    prDefault: string;
    prIcon: string;
  }
> = {
  xs: {
    height: "h-7",
    text: "text-xs",
    plDefault: "pl-2",
    plIcon: "pl-7",
    prDefault: "pr-2",
    prIcon: "pr-7",
  },
  sm: {
    height: "h-8",
    text: "text-xs",
    plDefault: "pl-2.5",
    plIcon: "pl-8",
    prDefault: "pr-2.5",
    prIcon: "pr-8",
  },
  md: {
    height: "h-9",
    text: "text-sm",
    plDefault: "pl-3",
    plIcon: "pl-9",
    prDefault: "pr-3",
    prIcon: "pr-9",
  },
  lg: {
    height: "h-10",
    text: "text-base",
    plDefault: "pl-3.5",
    plIcon: "pl-10",
    prDefault: "pr-3.5",
    prIcon: "pr-10",
  },
};

export const V2Input = React.forwardRef<HTMLInputElement, V2InputProps>(
  (
    {
      className,
      inputClassName,
      containerClassName,
      variant = "default",
      sizeVariant,
      size,
      leftIcon,
      rightIcon,
      clearable,
      onClear,
      error,
      value,
      defaultValue,
      onChange,
      disabled,
      inactive,
      readOnly,
      tabIndex,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const innerRef = React.useRef<HTMLInputElement | null>(null);
    const [internalVal, setInternalVal] = React.useState(defaultValue ?? "");
    const [tooltipOpen, setTooltipOpen] = React.useState(false);
    const [tooltipText, setTooltipText] = React.useState("");
    const isControlled = value !== undefined;
    const currentVal = isControlled ? value : internalVal;
    const hasValue =
      currentVal !== undefined && currentVal !== null && currentVal !== "";

    const handleTooltipOpenChange = React.useCallback(
      (nextOpen: boolean) => {
        if (!nextOpen) {
          setTooltipOpen(false);
          return;
        }
        const el = innerRef.current;
        const text = String(currentVal ?? "").trim();
        if (el && text && el.scrollWidth > el.clientWidth) {
          setTooltipText(text);
          setTooltipOpen(true);
        } else {
          setTooltipOpen(false);
        }
      },
      [currentVal],
    );

    const resolvedSize = sizeVariant ?? size ?? "md";
    const sizeStyle = SIZE_STYLES[resolvedSize] ?? SIZE_STYLES.md;

    const setMergedRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLInputElement | null>).current =
            node;
        }
      },
      [ref],
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInternalVal(e.target.value);
      onChange?.(e);
    };

    const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isControlled) setInternalVal("");
      if (innerRef.current) {
        innerRef.current.value = "";
      }
      onClear?.();
      if (onChange && innerRef.current) {
        const syntheticEvent = {
          target: innerRef.current,
          currentTarget: innerRef.current,
        } as unknown as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    const showClear = clearable && hasValue && !disabled && !inactive;

    return (
      <div
        className={cn("relative flex w-full items-center", containerClassName)}
      >
        {leftIcon && (
          <span className="pointer-events-none absolute left-2.5 flex items-center text-muted-fg [&>svg]:h-4 [&>svg]:w-4">
            {leftIcon}
          </span>
        )}
        <AppTooltip
          content={tooltipText}
          open={tooltipOpen}
          onOpenChange={handleTooltipOpenChange}
        >
          <input
            ref={setMergedRef}
            type={type}
            value={isControlled ? value : internalVal}
            disabled={disabled}
            readOnly={inactive || readOnly}
            aria-readonly={inactive || readOnly || undefined}
            tabIndex={disabled || inactive ? -1 : tabIndex}
            onChange={handleChange}
            className={cn(
              "flex w-full rounded-md border border-input bg-background transition-colors",
              "text-foreground placeholder:text-muted-fg",
              getV2FieldStateClasses({ disabled, inactive, error }),
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              sizeStyle.height,
              sizeStyle.text,
              leftIcon ? sizeStyle.plIcon : sizeStyle.plDefault,
              rightIcon || showClear ? sizeStyle.prIcon : sizeStyle.prDefault,
              variant === "search" &&
                "border-0 bg-transparent shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0",
              variant === "ghost" &&
                "border-0 bg-transparent hover:bg-muted/40 focus:ring-0 focus-visible:ring-0",
              inputClassName,
              className,
            )}
            {...props}
          />
        </AppTooltip>
        {showClear ? (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            tabIndex={-1}
            onClick={handleClear}
            className="absolute right-2 flex h-5 w-5 items-center justify-center rounded-sm text-muted-fg hover:text-foreground focus:outline-none"
            aria-label="Xóa"
          >
            <V2Icon icon={X} size={14} />
          </V2Button>
        ) : rightIcon ? (
          <span className="pointer-events-none absolute right-2.5 flex items-center text-muted-fg [&>svg]:h-4 [&>svg]:w-4">
            {rightIcon}
          </span>
        ) : null}
      </div>
    );
  },
);

V2Input.displayName = "V2Input";
