import * as React from "react";
import {
  V2Button,
  V2NumberInput,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { VAT_PERCENT_RATES } from "@/v2/core/vat-rates";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatQuoteNumber } from "../../garage-case-quote";
import "../garageCaseEntry.locale";

const QUICK_RATES = VAT_PERCENT_RATES.filter((rate) => rate > 0);

export interface GarageCaseInvoiceTaxModalProps {
  /** Thuế suất điền sẵn: mức chung của các hạng mục đã có thuế, không có thì mức mặc định đang cài. */
  initialRate: number | null;
  /** Tổng phiếu có thuế theo thuế suất; `null` là theo các dòng hiện tại. */
  totalOf: (rate: number | null) => number;
  onConfirm: (rate: number) => void;
  onClose: () => void;
}

/** Hộp bắt buộc nhập thuế suất khi bật "Xuất hóa đơn"; áp cho mọi hạng mục. Hủy là không bật. */
export function GarageCaseInvoiceTaxModal({
  initialRate,
  totalOf,
  onConfirm,
  onClose,
}: GarageCaseInvoiceTaxModalProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseEntry.invoiceTax.${key}`, fallback);
  const [rate, setRate] = React.useState<number | null>(initialRate);
  const valid = rate !== null && rate > 0 && rate <= 100;
  const confirm = () => {
    if (valid) onConfirm(rate);
  };
  const label = k("rate", "Thuế suất (%)");
  const before = totalOf(null);

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={k("title", "Nhập thuế suất để xuất hóa đơn")}
      size="md"
      // Phải nằm trên drawer.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <>
          <V2Button type="button" variant="outline" onClick={onClose}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button type="button" disabled={!valid} onClick={confirm}>
            {t("v2.garageCaseEntry.applyAll", "Áp dụng tất cả")}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="sm" data-testid="garage-case-invoice-tax-modal">
        <V2Text variant="body-sm">
          {k(
            "message",
            "Xuất hóa đơn thì mọi hạng mục phải có thuế suất. Mức này áp dụng cho tất cả hạng mục và các dòng thêm sau.",
          )}
        </V2Text>
        <V2Stack gap="xs" className="flex-row flex-wrap items-center">
          <V2Text variant="body-sm" weight="semibold">
            {label} <span className="text-destructive">*</span>
          </V2Text>
          <V2NumberInput
            autoFocus
            aria-label={label}
            aria-required
            sizeVariant="sm"
            className="w-20"
            min={0}
            max={100}
            decimals={2}
            value={rate}
            onValueChange={setRate}
            onKeyDown={(event) => {
              if (event.key === "Enter") confirm();
            }}
          />
          {QUICK_RATES.map((quick) => (
            <V2Button
              key={quick}
              type="button"
              size="xs"
              variant={rate === quick ? "primary" : "outline"}
              onClick={() => setRate(quick)}
            >
              {`${quick}%`}
            </V2Button>
          ))}
        </V2Stack>
        {before > 0 && (
          <V2Text variant="body-sm" color="muted">
            {`${k("total", "Tổng phiếu có thuế")}: ${formatQuoteNumber(before)}`}
            {valid && ` → ${formatQuoteNumber(totalOf(rate))}`}
          </V2Text>
        )}
      </V2Stack>
    </V2Modal>
  );
}
