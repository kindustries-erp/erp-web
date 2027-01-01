import { V2MoneyInput, V2NumberInput, V2Stack } from "@/v2/shared/components";

export interface GarageCaseEntryRateAmountInputProps {
  /** Nhãn của dòng; ô % mang nhãn `<label> (%)`. */
  label: string;
  rate: number | null;
  amount: number | null;
  error: boolean;
  onRateChange: (rate: number | null) => void;
  onAmountChange: (amount: number | null) => void;
}

/** Một dòng kiểu KGara: ô % chỉ vừa hai chữ số bên trái, nhường chỗ cho ô tiền bên phải. */
export function GarageCaseEntryRateAmountInput({
  label,
  rate,
  amount,
  error,
  onRateChange,
  onAmountChange,
}: GarageCaseEntryRateAmountInputProps) {
  return (
    <V2Stack gap="xs" className="w-full flex-row items-start">
      <V2NumberInput
        className="w-14 shrink-0 px-2"
        showCalculator={false}
        aria-label={`${label} (%)`}
        aria-invalid={error || undefined}
        placeholder="%"
        value={rate}
        onValueChange={onRateChange}
        decimals={2}
        min={0}
        max={100}
      />
      <V2MoneyInput
        hideWords
        wrapperClassName="flex-1"
        aria-label={label}
        aria-invalid={error || undefined}
        value={amount}
        onValueChange={onAmountChange}
        min={0}
      />
    </V2Stack>
  );
}
