import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2CheckboxRow } from "@/v2/shared/components/atoms/v2-checkbox-row";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatDebtInvoiceDate,
  formatDebtInvoiceMoney,
} from "../garageCaseDebtInvoices.helper";
import type { GarageDebtInvoiceCandidate } from "../garageCaseDebtInvoices.type";

const KEY = "v2.garageCaseDebtInvoices.pick";

export interface GarageDebtInvoicePickRowProps {
  invoice: GarageDebtInvoiceCandidate;
  selected: boolean;
  /** Số còn lại đúng bằng số khoản còn thiếu. */
  match: boolean;
  amount: number | null;
  disabled: boolean;
  onToggle: () => void;
  onAmountChange: (amount: number | null) => void;
}

/** Một hóa đơn trong hộp chọn; ô số tiền chỉ mở khi đã chọn. */
export function GarageDebtInvoicePickRow({
  invoice,
  selected,
  match,
  amount,
  disabled,
  onToggle,
  onAmountChange,
}: GarageDebtInvoicePickRowProps) {
  const { t } = useV2Translation();
  const { code } = invoice;
  return (
    <li className="flex flex-col gap-2 border-b border-border py-2 last:border-b-0 md:flex-row md:items-center">
      <V2CheckboxRow
        checked={selected}
        disabled={disabled}
        ariaLabel={t(`${KEY}.select`, { code })}
        onToggle={onToggle}
        className="min-h-11 min-w-0 flex-1 items-start"
      >
        <V2Stack className="min-w-0 flex-1">
          <V2Stack className="flex-row flex-wrap items-center gap-1.5">
            <V2Text variant="body-sm" weight="semibold">
              {code}
            </V2Text>
            <V2Text variant="caption" color="muted">
              {formatDebtInvoiceDate(invoice.issueDate)}
            </V2Text>
            {match && (
              <V2Badge size="xs" variant="success">
                {t(`${KEY}.match`)}
              </V2Badge>
            )}
            {invoice.linkedToCase && (
              <V2Badge size="xs" variant="outline">
                {t(`${KEY}.linked`)}
              </V2Badge>
            )}
          </V2Stack>
          <V2Text variant="caption" color="muted" className="break-words">
            {[invoice.partnerName, invoice.taxCode]
              .filter(Boolean)
              .join(" · ") || "—"}
          </V2Text>
          <V2Text variant="caption" className="tabular-nums">
            {`${t(`${KEY}.total`)} ${formatDebtInvoiceMoney(invoice.totalAmount)} · ${t(`${KEY}.remaining`)} ${formatDebtInvoiceMoney(invoice.remaining)}`}
          </V2Text>
        </V2Stack>
      </V2CheckboxRow>
      <V2MoneyInput
        hideWords
        decimals={2}
        value={amount}
        disabled={!selected || disabled}
        placeholder={t(`${KEY}.amount`)}
        aria-label={t(`${KEY}.amountOf`, { code })}
        wrapperClassName="md:w-44 md:shrink-0"
        onValueChange={onAmountChange}
      />
    </li>
  );
}
