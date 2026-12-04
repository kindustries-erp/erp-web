import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtPartyAmounts } from "../../../domain/rules/debtGroupBy.rule";
import type {
  DebtAmounts,
  DebtDirection,
} from "../../../domain/types/debtGroup.types";

export interface DebtPartyAmountsProps {
  direction: DebtDirection;
  amounts: DebtAmounts;
  /** Bỏ bên có số dư 0 (mặc định có) */
  skipZero?: boolean;
  className?: string;
}

/** Còn nợ theo từng bên: khách / bảo hiểm (phải thu), NCC / hoa hồng (phải trả). */
export const DebtPartyAmounts: React.FC<DebtPartyAmountsProps> = ({
  direction,
  amounts,
  skipZero = true,
  className,
}) => {
  const { t } = useV2Translation();
  const parts = debtPartyAmounts(direction, amounts, skipZero);
  if (parts.length === 0) {
    return (
      <V2Text as="span" color="muted">
        —
      </V2Text>
    );
  }
  return (
    <dl
      data-testid="debt-party-amounts"
      className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", className)}
    >
      {parts.map(({ party, amount }) => (
        <div key={party} className="flex items-baseline gap-1.5">
          <dt className="text-muted-fg">
            {t(`v2.debts.parties.${party}`, party)}
          </dt>
          <dd className="font-medium tabular-nums">{formatAmount(amount)}</dd>
        </div>
      ))}
    </dl>
  );
};
