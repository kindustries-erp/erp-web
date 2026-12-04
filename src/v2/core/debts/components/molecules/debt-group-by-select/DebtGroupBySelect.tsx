import * as React from "react";
import { Check, Layers } from "lucide-react";
import { V2Button, V2Dropdown, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  DEBT_GROUP_BY,
  type DebtGroupBy,
} from "../../../domain/types/debtGroup.types";

export interface DebtGroupBySelectProps {
  /** Cách gộp đang chọn */
  value: DebtGroupBy;
  onChange: (value: DebtGroupBy) => void;
  className?: string;
}

/** Nút "Xem theo": chọn gộp công nợ theo xe, khách hàng hoặc đối tượng. */
export const DebtGroupBySelect: React.FC<DebtGroupBySelectProps> = ({
  value,
  onChange,
  className,
}) => {
  const { t } = useV2Translation();
  const items = DEBT_GROUP_BY.map((key) => ({
    key,
    label: t(`v2.debts.groupBy.${key}`),
    icon: key === value ? <Check className="h-4 w-4" /> : undefined,
    onClick: () => {
      if (key !== value) onChange(key);
    },
  }));

  return (
    <V2Dropdown
      title={t("v2.debts.groupBy.label")}
      groups={[{ items }]}
      align="end"
      trigger={
        <V2Button
          variant="outline"
          data-testid="debt-group-by-select"
          data-value={value}
          className={cn("min-h-[44px] gap-1.5 sm:min-h-0", className)}
        >
          <Layers className="h-4 w-4" />
          <V2Text as="span" variant="body-sm" color="muted">
            {t("v2.debts.groupBy.label")}:
          </V2Text>
          <V2Text as="span" variant="body-sm" className="font-medium">
            {t(`v2.debts.groupBy.${value}`)}
          </V2Text>
        </V2Button>
      }
    />
  );
};
