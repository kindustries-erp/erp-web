import * as React from "react";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GarageCaseStatusBadge,
  garageVoucherCaseDebtDetail,
} from "@/v2/core/cases-garage";
import type { GarageCashflowCaseOption } from "../../api";
import { useGarageCashflowCasePicker } from "./GarageCashflowCasePicker.hook";

export interface GarageCashflowCasePickerProps {
  value: GarageCashflowCaseOption | null;
  onChange: (value: GarageCashflowCaseOption | null) => void;
  disabled?: boolean;
  /** Trong dòng chia phiếu DV: bỏ nhãn và ghi chú, nhãn chỉ còn cho trình đọc màn hình. */
  compact?: boolean;
  /** Phiếu DV đã chọn ở dòng khác, ẩn khỏi danh sách. */
  excludeIds?: string[];
  /** Từ khóa gợi ý ban đầu (ví dụ biển số xe), danh sách mở ra đã lọc theo từ khóa này. */
  defaultSearch?: string;
}

/** Ô chọn phiếu dịch vụ (không bắt buộc). Gắn phiếu DV thì phiếu thu chi tự trừ công nợ. */
export const GarageCashflowCasePicker: React.FC<
  GarageCashflowCasePickerProps
> = ({ value, onChange, disabled, compact, excludeIds, defaultSearch }) => {
  const { t } = useV2Translation();
  const { cases, setQuery, loading } = useGarageCashflowCasePicker(
    value,
    defaultSearch,
  );
  const label = t("v2.cashflowVouchers.fields.case");

  return (
    <div
      className="flex flex-col gap-1.5"
      data-testid="garage-cashflow-case-picker"
    >
      {!compact && <V2Text variant="label">{label}</V2Text>}
      <V2Combobox
        aria-label={label}
        value={value?.id ?? null}
        fallbackLabel={value?.caseCode}
        options={cases
          .filter((c) => c.id === value?.id || !excludeIds?.includes(c.id))
          .map((c) => ({
            value: c.id,
            label: c.caseCode,
            badge: c.statusName ? (
              <GarageCaseStatusBadge status={c.statusName} compact />
            ) : undefined,
            description: [c.licensePlate, c.customerCode, c.customerName]
              .filter(Boolean)
              .join(" · "),
            detail: garageVoucherCaseDebtDetail(
              (key, params) => t(`v2.garageCaseVouchers.split.${key}`, params),
              c,
            ),
          }))}
        onValueChange={(id) => onChange(cases.find((c) => c.id === id) ?? null)}
        onSearchChange={setQuery}
        clientFilter={false}
        searchPlaceholder={t("v2.garageCashflow.drawer.caseSearchPlaceholder")}
        loading={loading}
        clearable
        disabled={disabled}
        placeholder={t("v2.garageCashflow.drawer.casePlaceholder")}
      />
      {!compact && (
        <V2Text variant="caption" color="muted">
          {t("v2.cashflowVouchers.allocations.noCase")}
        </V2Text>
      )}
    </div>
  );
};
