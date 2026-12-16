import { V2DateTimePicker, V2Input, V2Textarea } from "@/v2/shared/components";
import { fromLocalInput, toLocalInput } from "../../../workshop";
import {
  GarageCaseHeaderFieldKind,
  type GarageCaseHeaderField,
} from "../garageCaseEntryHeader.helper";

export interface GarageCaseEntryHeaderInputProps {
  field: GarageCaseHeaderField;
  label: string;
  value: string;
  error: boolean;
  disabled: boolean;
  popoverAlign?: "start" | "center" | "end";
  onChange: (value: string) => void;
}

/** Ô nhập của một field đầu phiếu theo kiểu: chữ, đoạn văn, năm hoặc ngày giờ (giữ ISO). */
export function GarageCaseEntryHeaderInput({
  field,
  label,
  value,
  error,
  disabled,
  popoverAlign,
  onChange,
}: GarageCaseEntryHeaderInputProps) {
  if (field.kind === GarageCaseHeaderFieldKind.DATE_TIME) {
    return (
      <V2DateTimePicker
        aria-label={label}
        value={toLocalInput(value)}
        onValueChange={(local) => onChange(fromLocalInput(local) ?? "")}
        clearable
        disabled={disabled}
        popoverAlign={popoverAlign}
      />
    );
  }
  if (field.kind === GarageCaseHeaderFieldKind.LONG_TEXT) {
    return (
      <V2Textarea
        aria-label={label}
        rows={2}
        value={value}
        error={error}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  return (
    <V2Input
      aria-label={label}
      sizeVariant="sm"
      inputMode={
        field.kind === GarageCaseHeaderFieldKind.YEAR ? "numeric" : undefined
      }
      value={value}
      error={error}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
