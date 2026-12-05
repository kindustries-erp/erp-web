import * as React from "react";
import { V2AutocompleteInput } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { toCashflowPartnerOptions } from "../../../domain/rules/cashflowPartner.rule";
import type { CashflowPartnerAutocompleteProps } from "./CashflowPartnerAutocomplete.type";

/** Đối tượng thu chi: gõ tên hoặc số TK, chọn gợi ý thì module điền đủ tên + thông tin chuyển khoản. */
export const CashflowPartnerAutocomplete: React.FC<
  CashflowPartnerAutocompleteProps
> = ({
  value,
  onChange,
  partners,
  onSelect,
  onSearchChange,
  loading,
  disabled,
  invalid,
}) => {
  const { t } = useV2Translation();
  const options = React.useMemo(
    () => toCashflowPartnerOptions(partners),
    [partners],
  );
  return (
    <div data-testid="cashflow-partner-autocomplete">
      <V2AutocompleteInput
        value={value}
        onChange={onChange}
        options={options}
        onSelect={(option) => {
          const found = partners.find((p) => p.id === option.value);
          if (found) onSelect(found);
        }}
        onSearchChange={onSearchChange}
        loading={loading}
        disabled={disabled}
        placeholder={t("v2.cashflowVouchers.partner.placeholder")}
        aria-label={t("v2.cashflowVouchers.partner.label")}
        sizeVariant="sm"
        inputClassName={cn(invalid && "border-destructive")}
      />
    </div>
  );
};
