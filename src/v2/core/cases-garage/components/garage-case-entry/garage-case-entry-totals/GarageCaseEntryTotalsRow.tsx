import type * as React from "react";
import { V2NumberInput, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

export interface GarageCaseEntryTotalsRowProps {
  label: string;
  /** Giải thích ngắn, hiện khi rê chuột lên nhãn. */
  hint?: string;
  /** Số thứ tự hoặc công thức, ví dụ "(1) + (2)". Dòng `strong` thì nằm dưới nhãn. */
  note?: string;
  value: React.ReactNode;
  strong?: boolean;
}

/** Một dòng của khối tổng: nhãn bên trái, số tiền hoặc ô nhập bên phải. */
export function GarageCaseEntryTotalsRow({
  label,
  hint,
  note,
  value,
  strong = false,
}: GarageCaseEntryTotalsRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-7 items-center justify-between gap-2",
        strong && "border-t border-border pt-1.5",
      )}
    >
      <V2Text
        as="span"
        variant="body-sm"
        weight={strong ? "semibold" : undefined}
        color={strong ? undefined : "muted"}
        title={hint}
      >
        {label}
        {note && (
          <V2Text
            as="span"
            variant="caption"
            weight="normal"
            color="muted"
            className={cn(
              // Công thức luôn nằm trọn một dòng, không ngắt giữa chừng.
              "whitespace-nowrap tabular-nums",
              strong ? "block" : "ml-1 inline-block",
            )}
          >
            {note}
          </V2Text>
        )}
      </V2Text>
      <V2Text
        as="span"
        variant={strong ? "body" : "body-sm"}
        weight={strong ? "semibold" : "medium"}
        className="text-right tabular-nums"
      >
        {value}
      </V2Text>
    </div>
  );
}

export interface GarageCaseEntryTotalsInputProps {
  label: string;
  value: number | null;
  error?: boolean;
  onChange: (value: number | null) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

/** Ô nhập tiền trong khối tổng. */
export function GarageCaseEntryTotalsInput({
  label,
  value,
  error = false,
  onChange,
  onFocus,
  onBlur,
}: GarageCaseEntryTotalsInputProps) {
  return (
    <V2NumberInput
      aria-label={label}
      aria-invalid={error || undefined}
      sizeVariant="xs"
      className={cn("w-32 text-right", error && "border-destructive")}
      min={0}
      decimals={0}
      value={value}
      onValueChange={onChange}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  );
}
