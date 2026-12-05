import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { RadioGroup, RadioGroupItem } from "@/v2/shared/ui/radio-group";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2RadioCardLayout,
  type V2RadioCardGroupProps,
} from "./V2RadioCardGroup.type";

export function V2RadioCardGroup<T extends string>({
  name,
  ariaLabel,
  options,
  value,
  onValueChange,
  layout = V2RadioCardLayout.STACK,
  className,
}: V2RadioCardGroupProps<T>) {
  const idPrefix = React.useId();
  const inline = layout === V2RadioCardLayout.INLINE;

  return (
    <RadioGroup
      name={name}
      aria-label={ariaLabel}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn(inline ? "flex flex-wrap gap-1.5" : "gap-2", className)}
    >
      {options.map((option) => {
        const checked = option.value === value;
        const itemId = `${idPrefix}-${option.value}`;
        return (
          <div
            key={option.value}
            className={cn(
              inline
                ? "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors"
                : "flex items-start gap-2.5 rounded-lg border p-2.5 transition-colors",
              checked
                ? "border-primary/40 bg-primary/10 dark:border-teal-500/30 dark:bg-teal-500/[0.08]"
                : "border-transparent bg-muted/20 hover:bg-muted/40",
              option.disabled && "opacity-50",
            )}
          >
            <RadioGroupItem
              id={itemId}
              value={option.value}
              disabled={option.disabled}
              className={inline ? undefined : "mt-0.5"}
            />
            <V2Text asChild>
              <label
                htmlFor={itemId}
                className={cn(
                  "flex min-w-0 flex-1 flex-col gap-0.5",
                  option.disabled ? "cursor-not-allowed" : "cursor-pointer",
                )}
              >
                <span className="flex items-center gap-1.5">
                  {option.icon}
                  <V2Text
                    variant="body-sm"
                    className="font-medium text-foreground"
                  >
                    {option.label}
                  </V2Text>
                </span>
                {option.description && !inline && (
                  <V2Text variant="helper">{option.description}</V2Text>
                )}
              </label>
            </V2Text>
          </div>
        );
      })}
    </RadioGroup>
  );
}
