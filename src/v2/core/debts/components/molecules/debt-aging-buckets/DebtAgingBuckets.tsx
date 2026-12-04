import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  DEBT_AGING_BUCKETS,
  debtAgingTone,
} from "../../../domain/rules/debtAging.rule";
import type { DebtAmounts } from "../../../domain/types/debtGroup.types";
import { DEBT_TONE_BAR, DEBT_TONE_TEXT } from "../../debtTone.styles";

export interface DebtAgingBucketsProps {
  amounts: Pick<
    DebtAmounts,
    "aging0_30" | "aging31_60" | "aging61_90" | "agingOver90"
  >;
  className?: string;
}

/** Bốn nhóm tuổi nợ kèm thanh tỷ trọng; 2 cột trên mobile, 4 cột từ `sm`. */
export const DebtAgingBuckets: React.FC<DebtAgingBucketsProps> = ({
  amounts,
  className,
}) => {
  const { t } = useV2Translation();
  const total = DEBT_AGING_BUCKETS.reduce((s, k) => s + amounts[k], 0);
  return (
    <div
      data-testid="debt-aging-buckets"
      className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}
    >
      {DEBT_AGING_BUCKETS.map((bucket) => {
        const tone = debtAgingTone(bucket);
        const value = amounts[bucket];
        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
        return (
          <div
            key={bucket}
            data-testid={`debt-aging-${bucket}`}
            className="flex flex-col gap-1 rounded-md border border-border p-3"
          >
            <V2Text
              as="span"
              variant="body-sm"
              weight="medium"
              className={DEBT_TONE_TEXT[tone]}
            >
              {t(`v2.debts.aging.${bucket}`, bucket)}
            </V2Text>
            <V2Text as="span" weight="semibold" className="tabular-nums">
              {formatAmount(value)}
            </V2Text>
            <div className="h-1.5 overflow-hidden rounded bg-muted">
              <div
                className={cn("h-full", DEBT_TONE_BAR[tone])}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
