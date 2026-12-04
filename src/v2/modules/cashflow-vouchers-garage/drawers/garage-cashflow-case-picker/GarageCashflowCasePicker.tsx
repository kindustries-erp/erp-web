import * as React from "react";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCashflowCaseOption } from "../../api";
import { useGarageCashflowCasePicker } from "./GarageCashflowCasePicker.hook";

export interface GarageCashflowCasePickerProps {
  value: GarageCashflowCaseOption | null;
  onChange: (value: GarageCashflowCaseOption | null) => void;
  disabled?: boolean;
}

/** Ô chọn phiếu dịch vụ (không bắt buộc). Gắn phiếu DV thì phiếu thu chi tự trừ công nợ. */
export const GarageCashflowCasePicker: React.FC<
  GarageCashflowCasePickerProps
> = ({ value, onChange, disabled }) => {
  const { t } = useV2Translation();
  const { cases, setQuery, loading } = useGarageCashflowCasePicker(value);
  const label = t("v2.cashflowVouchers.fields.case");

  return (
    <div
      className="flex flex-col gap-1.5"
      data-testid="garage-cashflow-case-picker"
    >
      <V2Text variant="label">{label}</V2Text>
      <V2Combobox
        aria-label={label}
        value={value?.id ?? null}
        fallbackLabel={value?.caseCode}
        options={cases.map((c) => ({
          value: c.id,
          label: c.caseCode,
          description: [c.licensePlate, c.customerName]
            .filter(Boolean)
            .join(" · "),
        }))}
        onValueChange={(id) => onChange(cases.find((c) => c.id === id) ?? null)}
        onSearchChange={setQuery}
        loading={loading}
        clearable
        disabled={disabled}
        placeholder={t("v2.garageCashflow.drawer.casePlaceholder")}
      />
      <V2Text variant="caption" color="muted">
        {t("v2.cashflowVouchers.allocations.noCase")}
      </V2Text>
    </div>
  );
};
