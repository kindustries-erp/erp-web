import { V2NumberInput, V2Stack } from "@/v2/shared/components";
import { formatQuoteNumber } from "../../garage-case-quote";

export interface GarageCaseEntryLineDiscountCellProps {
  mode: "rate" | "amount";
  label: string;
  /** `quantity * unitPrice` của dòng để quy đổi `%` ↔ `Số tiền`. */
  base: number;
  amount: number | null;
  editing: boolean;
  onChange: (amount: number | null) => void;
}

/**
 * Ô chiết khấu từng dòng (cột `CK (%)` hoặc `Chiết khấu`): đồng bộ 2 chiều `%` ↔ `Số tiền`.
 * Nhập `%` tính ra `lineDiscountAmount`; nhập `Số tiền` tự cập nhật `%` ở cột bên cạnh.
 */
export function GarageCaseEntryLineDiscountCell({
  mode,
  label,
  base,
  amount,
  editing,
  onChange,
}: GarageCaseEntryLineDiscountCellProps) {
  const pct =
    base > 0 && amount !== null && amount > 0
      ? Math.round((amount / base) * 10000) / 100
      : amount === 0
        ? 0
        : null;

  if (mode === "rate") {
    if (!editing) {
      return pct !== null && pct > 0 ? `${pct.toLocaleString("vi-VN")}%` : "—";
    }
    return (
      <V2NumberInput
        aria-label={label}
        placeholder="%"
        showCalculator={false}
        sizeVariant="xs"
        min={0}
        max={100}
        decimals={2}
        value={pct}
        onValueChange={(value) =>
          onChange(
            value === null
              ? null
              : Math.round(((base * value) / 100) * 100) / 100,
          )
        }
      />
    );
  }

  if (!editing) return formatQuoteNumber(amount);
  return (
    <V2NumberInput
      aria-label={label}
      sizeVariant="xs"
      min={0}
      decimals={2}
      value={amount}
      onValueChange={onChange}
    />
  );
}

export interface GarageCaseEntryLineDiscountPairProps extends Omit<
  GarageCaseEntryLineDiscountCellProps,
  "mode" | "label"
> {
  rateLabel: string;
  amountLabel: string;
}

/** Chiết khấu dòng trong bảng gọn: ô % và ô tiền nằm chung một cột; khi xem là một dòng `% · tiền`. */
export function GarageCaseEntryLineDiscountPair({
  rateLabel,
  amountLabel,
  ...props
}: GarageCaseEntryLineDiscountPairProps) {
  if (!props.editing) {
    if (!props.amount) return "—";
    return (
      <>
        <GarageCaseEntryLineDiscountCell
          {...props}
          mode="rate"
          label={rateLabel}
        />
        {" · "}
        <GarageCaseEntryLineDiscountCell
          {...props}
          mode="amount"
          label={amountLabel}
        />
      </>
    );
  }
  return (
    <V2Stack gap="none" className="flex-row gap-1">
      <div className="w-11 shrink-0">
        <GarageCaseEntryLineDiscountCell
          {...props}
          mode="rate"
          label={rateLabel}
        />
      </div>
      <div className="min-w-0 flex-1">
        <GarageCaseEntryLineDiscountCell
          {...props}
          mode="amount"
          label={amountLabel}
        />
      </div>
    </V2Stack>
  );
}
