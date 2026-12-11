import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCashflowAccountOptionsQuery } from "../../../api/queries/useCashflowManagementQueries";
import type { CashflowSourceType } from "../../../api/dtos/cashflowManagement.dto";

export interface CashflowManagementAccountFilterProps {
  sourceType: CashflowSourceType;
  value: string | null;
  onChange: (value: string | null) => void;
}

/** Ô chọn tài khoản ngân hàng (BANK) hoặc sổ quỹ (CASH) trong bảng lọc. */
export const CashflowManagementAccountFilter: React.FC<
  CashflowManagementAccountFilterProps
> = ({ sourceType, value, onChange }) => {
  const { t } = useV2Translation();
  const { data = [], isFetching } = useCashflowAccountOptionsQuery(sourceType);
  const label = t(
    `v2.cashflowManagement.filter.${sourceType === "BANK" ? "bankAccount" : "cashBook"}`,
  );

  return (
    <div className="flex flex-col gap-1">
      <V2Text as="span" color="muted">
        {label}
      </V2Text>
      <V2Combobox
        aria-label={label}
        options={data}
        value={value}
        onValueChange={onChange}
        loading={isFetching}
        placeholder={t("v2.cashflowManagement.filter.all")}
        clearable
      />
    </div>
  );
};
CashflowManagementAccountFilter.displayName = "CashflowManagementAccountFilter";
