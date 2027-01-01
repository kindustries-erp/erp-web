import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { Calculator, V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { Input } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import { getV2FieldStateClasses } from "@/v2/shared/utils/v2FieldState";
import { splitContainerLayoutClasses } from "./V2NumberInput.helper";
import { useV2NumberInput } from "./V2NumberInput.hook";
import type {
  V2NumberInputProps,
  V2NumberInputSize,
} from "./V2NumberInput.type";

const SIZE_STYLES: Record<V2NumberInputSize, string> = {
  xs: "h-7 text-xs px-2",
  sm: "h-8 text-sm px-3",
  md: "h-9 text-sm px-3",
  lg: "h-10 text-base px-3.5",
};

/** Ô nhập số: hiển thị có dấu phân cách nghìn khi không gõ, `,` là dấu thập phân khi gõ */
export const V2NumberInput = React.forwardRef<
  HTMLInputElement,
  V2NumberInputProps
>(
  (
    {
      value,
      onValueChange,
      size,
      sizeVariant,
      decimals = 0,
      min,
      max,
      allowNegative = false,
      locale = "vi-VN",
      inactive,
      disabled,
      readOnly,
      tabIndex,
      showCalculator = true,
      calculatorLabel,
      className,
      onFocus,
      onBlur,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const { t } = useV2Translation();
    const resolvedSize = sizeVariant ?? size ?? "sm";
    const canShowCalculator = Boolean(
      showCalculator && !disabled && !inactive && !readOnly,
    );
    const { wrapperClass, inputClass } = React.useMemo(
      () => splitContainerLayoutClasses(className),
      [className],
    );
    const resolvedTargetLabel =
      calculatorLabel ??
      props["aria-label"] ??
      (typeof props.placeholder === "string" ? props.placeholder : undefined);

    const {
      inputRef,
      shown,
      isLinkedToCalculator,
      handleOpenCalculator,
      handleKeyDown,
      handleFocus,
      handleChange,
      handleBlur,
    } = useV2NumberInput({
      value,
      onValueChange,
      decimals,
      min,
      max,
      allowNegative,
      locale,
      canShowCalculator,
      calculatorLabel: resolvedTargetLabel,
      onFocus,
      onBlur,
      onKeyDown,
    });
    React.useImperativeHandle(ref, () => inputRef.current!, [inputRef]);

    const inputElement = (
      <Input
        {...props}
        ref={inputRef}
        type="text"
        inputMode={decimals > 0 ? "decimal" : "numeric"}
        value={shown}
        disabled={disabled}
        readOnly={inactive || readOnly}
        aria-readonly={inactive || readOnly || undefined}
        tabIndex={disabled || inactive ? -1 : tabIndex}
        className={cn(
          SIZE_STYLES[resolvedSize],
          "text-right tabular-nums",
          getV2FieldStateClasses({ disabled, inactive }),
          canShowCalculator ? inputClass : className,
          canShowCalculator && (resolvedSize === "xs" ? "pl-6" : "pl-7"),
        )}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    );

    if (!canShowCalculator) {
      return inputElement;
    }

    const openCalcTooltip = t(
      "v2.fx570Calculator.openForField",
      "Mở máy tính fx-570ES cho ô này",
    );

    return (
      <div className={cn("relative flex w-full items-center", wrapperClass)}>
        <AppTooltip
          content={openCalcTooltip}
          side={V2PopoverSide.TOP}
          triggerOnFocus={false}
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            tabIndex={-1}
            data-testid="v2-number-calc-btn"
            aria-label={openCalcTooltip}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleOpenCalculator}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 border-0 shadow-none p-0",
              resolvedSize === "xs" ? "left-0.5 h-5 w-5" : "left-1 h-6 w-6",
              isLinkedToCalculator
                ? "text-primary bg-primary/15"
                : "text-muted-fg/75 hover:text-primary hover:bg-primary/10",
            )}
          >
            <V2Icon icon={Calculator} size={resolvedSize === "xs" ? 12 : 13} />
          </V2Button>
        </AppTooltip>
        {inputElement}
      </div>
    );
  },
);
V2NumberInput.displayName = "V2NumberInput";
