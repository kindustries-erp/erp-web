import * as React from "react";
import { Checkbox } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import type { V2CheckboxRowProps } from "./V2CheckboxRow.type";

const ROW =
  "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-muted";

/**
 * Dòng checkbox bấm được cả nhãn, dùng trong danh sách chọn nhiều (popover lọc cột, menu nhóm). Bấm nhãn hay
 * bấm ô tick đều gọi `onToggle` đúng một lần.
 */
export const V2CheckboxRow: React.FC<V2CheckboxRowProps> = ({
  checked,
  onToggle,
  children,
  ariaLabel,
  disabled = false,
  className,
}) => {
  const id = React.useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        ROW,
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
      onClick={(event) => {
        event.preventDefault();
        if (!disabled) onToggle();
      }}
    >
      <Checkbox
        id={id}
        aria-label={ariaLabel}
        checked={checked}
        disabled={disabled}
        onClick={(event) => event.stopPropagation()}
        onCheckedChange={onToggle}
      />
      {children}
    </label>
  );
};
V2CheckboxRow.displayName = "V2CheckboxRow";
