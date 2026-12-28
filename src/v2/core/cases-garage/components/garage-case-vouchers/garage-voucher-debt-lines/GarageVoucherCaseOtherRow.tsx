import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Checkbox } from "@/v2/shared/ui/checkbox";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageVoucherCaseOther } from "../garageVoucherCaseSplit.rule";
import { GARAGE_DEBT_ROW_CLASS } from "./garageVoucherDebtRow.class";
import { GARAGE_VOUCHER_OTHER_NOTE_MAX } from "./GarageVoucherOtherAmount";

export interface GarageVoucherCaseOtherRowProps {
  /** Có giá trị là đang tick. */
  value?: GarageVoucherCaseOther | null;
  onToggle: () => void;
  onChange: (value: GarageVoucherCaseOther) => void;
  /** Đã bấm lưu mà còn thiếu lý do. */
  noteError?: boolean;
  disabled?: boolean;
}

/** Dòng "Khác của phiếu này": tiền gắn với phiếu dịch vụ nhưng không trừ công nợ, bắt buộc ghi lý do. */
export function GarageVoucherCaseOtherRow({
  value,
  onToggle,
  onChange,
  noteError,
  disabled,
}: GarageVoucherCaseOtherRowProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.debtLines.${key}`);
  const missingNote = !!noteError && !value?.note.trim();
  return (
    <div
      className={cn(GARAGE_DEBT_ROW_CLASS, "border-t border-border")}
      data-testid="garage-voucher-case-other"
    >
      <V2Text
        as="label"
        className="col-span-2 flex min-w-0 cursor-pointer items-center gap-2 sm:col-span-1"
      >
        <Checkbox
          aria-label={tr("caseOther")}
          checked={!!value}
          disabled={disabled}
          onCheckedChange={onToggle}
        />
        <V2Text truncate>{tr("caseOther")}</V2Text>
      </V2Text>
      {value && (
        <>
          <div className="col-span-2">
            <V2Input
              aria-label={tr("caseOtherReason")}
              value={value.note}
              onChange={(e) => onChange({ ...value, note: e.target.value })}
              placeholder={tr("otherReasonPlaceholder")}
              maxLength={GARAGE_VOUCHER_OTHER_NOTE_MAX}
              disabled={disabled}
              aria-invalid={missingNote || undefined}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <V2MoneyInput
              aria-label={tr("caseOtherAmount")}
              value={value.amount}
              onValueChange={(amount) => onChange({ ...value, amount })}
              hideWords
              disabled={disabled}
              className="text-right"
            />
          </div>
        </>
      )}
    </div>
  );
}
