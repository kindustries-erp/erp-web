import * as React from "react";
import { garageCaseQuoteRateAmount } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryRateAmountInput } from "./GarageCaseEntryRateAmountInput";

export interface GarageCaseEntryQuoteRateInputProps {
  label: string;
  /** Số tiền đang lưu trong nháp. */
  value: number | null;
  /** Số gốc tính % (`garageCaseQuoteRateBase`). */
  base: number;
  error: boolean;
  onChange: (value: number | null) => void;
}

/**
 * Ô tiền có ô % đứng trước như KGara. % chỉ giữ ở FE (không lưu): gõ % thì ghi số tiền = số gốc × %, số gốc
 * đổi (sửa hạng mục, chiết khấu, chế tài) thì tính lại; gõ tiền thì bỏ %.
 */
export function GarageCaseEntryQuoteRateInput({
  label,
  value,
  base,
  error,
  onChange,
}: GarageCaseEntryQuoteRateInputProps) {
  const [rate, setRate] = React.useState<number | null>(null);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    if (rate === null) return;
    const next = garageCaseQuoteRateAmount(base, rate);
    if (next !== value) onChangeRef.current(next);
  }, [base, rate, value]);

  return (
    <GarageCaseEntryRateAmountInput
      label={label}
      rate={rate}
      amount={value}
      error={error}
      onRateChange={(next) => {
        setRate(next);
        if (next === null) onChange(null);
      }}
      onAmountChange={(next) => {
        setRate(null);
        onChange(next);
      }}
    />
  );
}
