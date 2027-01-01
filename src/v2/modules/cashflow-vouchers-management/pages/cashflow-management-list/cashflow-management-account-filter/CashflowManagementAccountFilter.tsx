import * as React from "react";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCashflowAccountOptionsQuery } from "../../../api/queries/useCashflowManagementQueries";
import { cn } from "@/v2/shared/utils/cn";
import type { CashflowSourceType } from "../../../api/dtos/cashflowManagement.dto";

export interface CashflowManagementAccountFilterProps {
  sourceType: CashflowSourceType;
  value: string | null;
  onChange: (value: string | null) => void;
}

/** Ô chọn tài khoản ngân hàng (BANK) hoặc sổ quỹ (CASH) ở đầu hàng bộ lọc của bảng. */
export const CashflowManagementAccountFilter: React.FC<
  CashflowManagementAccountFilterProps
> = ({ sourceType, value, onChange }) => {
  const { t } = useV2Translation();
  const { data = [], isFetching } = useCashflowAccountOptionsQuery(sourceType);
  const isBank = sourceType === "BANK";
  const label = t(
    `v2.cashflowManagement.filter.${isBank ? "bankAccount" : "cashBook"}`,
  );
  const shortLabel = isBank
    ? t("v2.cashflowManagement.filter.bankAccountShort")
    : label;

  return (
    <V2Combobox
      aria-label={label}
      options={data}
      value={value}
      onValueChange={onChange}
      loading={isFetching}
      placeholder={`${shortLabel}: ${t("v2.cashflowManagement.filter.all")}`}
      clearable
      className={cn(
        "w-40 [&_[role=combobox]]:h-8 [&_[role=combobox]]:rounded-lg [&_[role=combobox]]:bg-surface [&_[role=combobox]_span]:text-xs",
        value &&
          "[&_[role=combobox]]:border-primary/40 [&_[role=combobox]]:bg-primary/5",
      )}
    />
  );
};
CashflowManagementAccountFilter.displayName = "CashflowManagementAccountFilter";
