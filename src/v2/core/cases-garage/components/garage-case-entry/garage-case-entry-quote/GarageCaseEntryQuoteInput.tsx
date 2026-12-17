import { V2Input, V2MoneyInput, V2NumberInput } from "@/v2/shared/components";
import {
  GarageCaseQuoteFieldKind,
  type GarageCaseQuoteField,
} from "../garageCaseEntryQuote.helper";

export interface GarageCaseEntryQuoteInputProps {
  field: GarageCaseQuoteField;
  label: string;
  value: string | number | null;
  error: boolean;
  onChange: (value: string | number | null) => void;
}

/** Ô nhập một field báo giá: chữ, số km, tiền (đồng) hoặc phần trăm (0–100). */
export function GarageCaseEntryQuoteInput({
  field,
  label,
  value,
  error,
  onChange,
}: GarageCaseEntryQuoteInputProps) {
  if (field.kind === GarageCaseQuoteFieldKind.TEXT) {
    return (
      <V2Input
        aria-label={label}
        sizeVariant="sm"
        value={typeof value === "string" ? value : ""}
        error={error}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  if (field.kind === GarageCaseQuoteFieldKind.MONEY) {
    return (
      <V2MoneyInput
        aria-label={label}
        aria-invalid={error || undefined}
        value={typeof value === "number" ? value : null}
        onValueChange={onChange}
      />
    );
  }
  const percent = field.kind === GarageCaseQuoteFieldKind.PERCENT;
  return (
    <V2NumberInput
      aria-label={label}
      aria-invalid={error || undefined}
      value={typeof value === "number" ? value : null}
      onValueChange={onChange}
      decimals={percent ? 2 : 0}
      min={0}
      max={percent ? 100 : undefined}
    />
  );
}
