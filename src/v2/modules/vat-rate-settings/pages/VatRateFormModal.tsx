import * as React from "react";
import {
  VAT_PERCENT_RATES,
  vnDay,
  type VatRateSetting,
} from "@/v2/core/vat-rates";
import { V2Button, V2Stack, V2Text } from "@/v2/shared/components";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import type { VatRateInput } from "../api/vatRateSettingsApi";

const RATE_OPTIONS = VAT_PERCENT_RATES.map((rate) => ({
  value: String(rate),
  label: `${rate}%`,
}));

export interface VatRateFormModalProps {
  /** Mức đang sửa; bỏ trống là thêm mới. */
  row?: VatRateSetting;
  rates: readonly VatRateSetting[];
  saving: boolean;
  tr: (key: string) => string;
  onSubmit: (input: VatRateInput) => void;
  onClose: () => void;
}

/** Hộp thêm hoặc sửa một mức thuế suất. Ngày đã qua vẫn lưu được, có cảnh báo. */
export function VatRateFormModal({
  row,
  rates,
  saving,
  tr,
  onSubmit,
  onClose,
}: VatRateFormModalProps) {
  const [rate, setRate] = React.useState(row ? String(row.rate) : null);
  const [day, setDay] = React.useState(row?.effectiveFrom ?? null);
  const duplicate = rates.some(
    (r) => r.effectiveFrom === day && r.id !== row?.id,
  );
  const valid = rate !== null && day !== null && !duplicate;

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={tr(row ? "editTitle" : "addTitle")}
      size="sm"
      footer={
        <>
          <V2Button variant="outline" disabled={saving} onClick={onClose}>
            {tr("cancel")}
          </V2Button>
          <V2Button
            disabled={!valid || saving}
            onClick={() =>
              valid && onSubmit({ rate: Number(rate), effectiveFrom: day })
            }
          >
            {tr("save")}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="sm" data-testid="vat-rate-form">
        <V2Stack gap="xs">
          <V2Text variant="body-sm">{tr("rate")}</V2Text>
          <V2Combobox
            aria-label={tr("rate")}
            options={RATE_OPTIONS}
            value={rate}
            searchable={false}
            onValueChange={setRate}
          />
        </V2Stack>
        <V2Stack gap="xs">
          <V2Text variant="body-sm">{tr("effectiveFrom")}</V2Text>
          <V2DatePicker
            aria-label={tr("effectiveFrom")}
            value={day}
            onValueChange={setDay}
          />
        </V2Stack>
        {duplicate ? (
          <V2AlertBanner>{tr("duplicate")}</V2AlertBanner>
        ) : (
          day !== null &&
          day <= vnDay() && (
            <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
              {tr("pastWarning")}
            </V2AlertBanner>
          )
        )}
      </V2Stack>
    </V2Modal>
  );
}
