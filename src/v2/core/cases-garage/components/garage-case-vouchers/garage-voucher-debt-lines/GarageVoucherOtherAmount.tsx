import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";

/** Giới hạn khớp `other_note` ở erp-api. */
export const GARAGE_VOUCHER_OTHER_NOTE_MAX = 500;

export interface GarageVoucherOtherAmountProps {
  total: number | null;
  /** Tổng tiền đã chia cho các phiếu dịch vụ, gồm phần Khác của từng phiếu. */
  allocated: number;
  /** Tiền không thuộc phiếu dịch vụ nào. */
  other: number;
  /** Phần Khác nằm trong `allocated`. */
  caseOther?: number;
  note: string;
  onOtherChange: (amount: number | null) => void;
  onNoteChange: (note: string) => void;
  /** Đã bấm lưu mà chưa ghi lý do. */
  noteError?: string | null;
  disabled?: boolean;
}

/** Tiền trong phiếu không thuộc phiếu dịch vụ nào: số tiền và lý do, kèm phép cộng của cả phiếu. */
export function GarageVoucherOtherAmount({
  total,
  allocated,
  other,
  caseOther = 0,
  note,
  onOtherChange,
  onNoteChange,
  noteError,
  disabled,
}: GarageVoucherOtherAmountProps) {
  const { t } = useV2Translation();
  const tr = (key: string, params?: Record<string, string>) =>
    t(`v2.garageCaseVouchers.debtLines.${key}`, params);
  const over = allocated > (total ?? 0);
  const allOther = other + caseOther;
  const money = {
    total: formatGarageMoney(total ?? 0),
    cases: formatGarageMoney(over ? allocated : allocated - caseOther),
    other: formatGarageMoney(allOther),
  };
  return (
    <div className="flex flex-col gap-1" data-testid="garage-voucher-other">
      <div className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <V2Text as="label" className="flex min-w-0 flex-col gap-1">
          <V2Text variant="label">{tr("other")}</V2Text>
          <V2MoneyInput
            aria-label={tr("other")}
            value={other || null}
            onValueChange={onOtherChange}
            hideWords
            disabled={disabled}
            className="text-right"
          />
        </V2Text>
        <V2Text as="label" className="flex min-w-0 flex-col gap-1">
          <V2Text variant="label" required={other > 0}>
            {tr("otherReason")}
          </V2Text>
          <V2Input
            aria-label={tr("otherReason")}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={tr("otherReasonPlaceholder")}
            maxLength={GARAGE_VOUCHER_OTHER_NOTE_MAX}
            disabled={disabled}
            aria-invalid={!!noteError || undefined}
          />
        </V2Text>
      </div>
      <V2Text
        variant="caption"
        color={over ? "destructive" : "muted"}
        role={over ? "alert" : undefined}
        data-testid="garage-voucher-other-sum"
      >
        {tr(over ? "overTotal" : allOther > 0 ? "sum" : "sumPlain", money)}
      </V2Text>
    </div>
  );
}
