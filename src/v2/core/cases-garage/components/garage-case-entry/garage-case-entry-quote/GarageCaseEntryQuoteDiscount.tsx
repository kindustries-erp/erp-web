import { V2Text } from "@/v2/shared/components";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import {
  garageCaseQuoteDiscountAmount,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryRateAmountInput } from "./GarageCaseEntryRateAmountInput";

export interface GarageCaseEntryQuoteDiscountProps {
  label: string;
  values: GarageCaseQuoteDraft;
  /** Thành tiền trước thuế của bảng hạng mục, để suy ra tiền từ tỷ lệ. */
  preTaxAmount: number;
  editable: boolean;
  error: boolean;
  onChange: (key: GarageCaseQuoteKey, value: number | null) => void;
}

/**
 * Dòng "Chiết khấu" như KGara: % (lưu `discountRate`) và tiền (`discountAmount`). Gõ % thì ô tiền hiện số suy
 * ra từ thành tiền trước thuế; gõ tiền thì bỏ tỷ lệ và lấy đúng số tiền.
 */
export function GarageCaseEntryQuoteDiscount({
  label,
  values,
  preTaxAmount,
  editable,
  error,
  onChange,
}: GarageCaseEntryQuoteDiscountProps) {
  const storedRate =
    typeof values.discountRate === "number" ? values.discountRate : null;
  const amount = garageCaseQuoteDiscountAmount(values, preTaxAmount);
  const displayRate =
    storedRate !== null
      ? storedRate
      : amount !== null && preTaxAmount > 0
        ? Math.round((amount / preTaxAmount) * 10000) / 100
        : null;

  if (!editable) {
    const parts = [
      displayRate ? `${displayRate.toLocaleString("vi-VN")}%` : null,
      amount !== null ? formatFullCurrency(amount) : null,
    ].filter(Boolean);
    return (
      <V2Text variant="body" className="min-h-8 content-center">
        {parts.length ? parts.join(" · ") : "—"}
      </V2Text>
    );
  }
  return (
    <GarageCaseEntryRateAmountInput
      label={label}
      rate={displayRate}
      amount={amount}
      error={error}
      onRateChange={(value) => onChange("discountRate", value)}
      onAmountChange={(value) => onChange("discountAmount", value)}
    />
  );
}
