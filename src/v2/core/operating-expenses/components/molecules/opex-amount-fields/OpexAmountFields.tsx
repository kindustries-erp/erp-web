import * as React from "react";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { cn } from "@/v2/shared/utils/cn";
import {
  OpexAmountError,
  validateOpexAmounts,
} from "../../../domain/rules/opexAmount.rule";

export interface OpexAmountValue {
  amount: string;
  ojAmount: string;
}

export interface OpexAmountFieldsProps {
  value: OpexAmountValue;
  onChange: (patch: Partial<OpexAmountValue>) => void;
  viewing?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Bỏ dấu phân cách hàng nghìn người dùng gõ; giữ dấu âm và phần thập phân. */
const normalizeMoney = (raw: string) => raw.replace(/[\s,]/g, "");

/** Cặp ô Số tiền và Số tiền OJ, kiểm tra cùng quy tắc với API (cùng dấu, |OJ| ≤ |số tiền|). */
export const OpexAmountFields: React.FC<OpexAmountFieldsProps> = ({
  value,
  onChange,
  viewing,
  disabled,
  className,
}) => {
  const { t } = useV2Translation();
  const error = value.amount.trim()
    ? validateOpexAmounts(value.amount, value.ojAmount)
    : null;
  const errorText = error ? t(`v2.operatingExpenses.errors.${error}`) : null;
  const display = (v: string) => (v.trim() ? formatAmount(Number(v)) : "");

  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}>
      <V2FormField
        name="amount"
        label={t("v2.operatingExpenses.fields.amount", "Số tiền")}
        required
        viewing={viewing}
        disabled={disabled}
        value={viewing ? display(value.amount) : value.amount}
        onChange={(v: string) => onChange({ amount: normalizeMoney(v) })}
        error={error === OpexAmountError.INVALID ? errorText : undefined}
      />
      <V2FormField
        name="ojAmount"
        label={t("v2.operatingExpenses.fields.ojAmount", "Số tiền OJ")}
        viewing={viewing}
        disabled={disabled}
        value={viewing ? display(value.ojAmount) : value.ojAmount}
        onChange={(v: string) => onChange({ ojAmount: normalizeMoney(v) })}
        error={error === OpexAmountError.OJ_EXCEEDS ? errorText : undefined}
      />
    </div>
  );
};
