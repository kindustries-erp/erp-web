import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { activeAllocationTotal } from "../../../domain/rules/cashflowStatus.rule";
import type { CashflowVoucherAllocation } from "../../../domain/types/cashflowVoucher.types";

export interface CashflowAllocationListProps {
  rows?: CashflowVoucherAllocation[];
  loading?: boolean;
  error?: boolean;
  /** Phiếu không gắn phiếu dịch vụ thì giải thích vì sao không trừ nợ. */
  hasCase: boolean;
}

const k = (key: string) => `v2.cashflowVouchers.allocations.${key}`;

/** Phần phiếu đã trừ vào công nợ: khoản nợ, số tiền, đang trừ / đã đảo / dòng đảo. */
export const CashflowAllocationList: React.FC<CashflowAllocationListProps> = ({
  rows,
  loading,
  error,
  hasCase,
}) => {
  const { t } = useV2Translation();
  if (loading) return <V2Skeleton className="h-24 w-full" />;
  if (error)
    return (
      <V2Text variant="caption" color="destructive" role="alert">
        {t(k("loadError"))}
      </V2Text>
    );
  if (!rows?.length)
    return (
      <V2Text color="muted" data-testid="cashflow-allocations-empty">
        {t(k(hasCase ? "empty" : "noCase"))}
      </V2Text>
    );

  const state = (r: CashflowVoucherAllocation) =>
    r.reversalOfId ? "reversal" : r.reversedAt ? "reversed" : "active";

  return (
    <div className="flex flex-col gap-2" data-testid="cashflow-allocations">
      {rows.map((r) => (
        <div
          key={r.id}
          className="flex items-start justify-between gap-3 rounded-md border border-border p-3"
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <V2Text weight="medium" truncate>
              {[r.caseCode, r.licensePlate].filter(Boolean).join(" · ") ||
                r.partyName ||
                r.partyCode}
            </V2Text>
            <V2Text variant="caption" color="muted">
              {t(k(r.direction === "PAYABLE" ? "payable" : "receivable"))}
              {r.partyName ? ` · ${r.partyName}` : ""}
            </V2Text>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <V2Text
              weight="semibold"
              color={state(r) === "active" ? "default" : "muted"}
              className={state(r) === "active" ? undefined : "line-through"}
            >
              {formatAmount(r.amount)}
            </V2Text>
            <V2Badge variant={state(r) === "active" ? "success" : "outline"}>
              {t(k(state(r)))}
            </V2Badge>
          </div>
        </div>
      ))}
      <V2Text weight="semibold" className="self-end">
        {t(k("total"))}: {formatAmount(activeAllocationTotal(rows))}
      </V2Text>
    </div>
  );
};
