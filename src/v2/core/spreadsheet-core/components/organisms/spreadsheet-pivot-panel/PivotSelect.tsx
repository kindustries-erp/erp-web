import * as React from "react";
import { V2Combobox } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

export interface PivotSelectProps<T extends string> {
  label: string;
  value: T;
  values: readonly T[];
  labelOf: (value: T) => string;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Lựa chọn không dùng được lúc này: hiện mờ, không bấm được. */
  isOff?: (value: T) => boolean;
  className?: string;
}

/** Ô chọn gọn (cao 28px) cho các lựa chọn cố định trong bảng cấu hình. */
export const PivotSelect = <T extends string>({
  label,
  value,
  values,
  labelOf,
  onChange,
  disabled,
  isOff,
  className,
}: PivotSelectProps<T>) => (
  <V2Combobox
    aria-label={label}
    searchable={false}
    disabled={disabled}
    value={value}
    options={values.map((v) => ({
      value: v,
      label: labelOf(v),
      disabled: isOff?.(v),
    }))}
    onValueChange={(next) => next && onChange(next as T)}
    className={cn(
      "shrink-0 [&_[role=combobox]]:h-7 [&_[role=combobox]]:min-h-0 [&_[role=combobox]]:pl-2 [&_[role=combobox]]:pr-7 [&_[role=combobox]]:text-xs",
      className,
    )}
  />
);
