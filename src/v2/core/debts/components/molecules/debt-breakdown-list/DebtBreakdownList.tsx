import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { V2Panel } from "@/v2/shared/components/molecules/v2-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { isUnassignedDebtGroupKey } from "../../../domain/rules/debtGroupBy.rule";
import type { DebtGroupBreakdownRow } from "../../../domain/types/debtGroup.types";
import { DebtAgingBadge } from "../debt-aging-badge";

export interface DebtBreakdownListProps {
  title: string;
  rows?: DebtGroupBreakdownRow[];
  loading?: boolean;
  className?: string;
}

/** Bảng phụ của nhóm: theo đối tượng (gộp theo xe) hoặc theo xe; tên, loại, còn nợ / phát sinh, tuổi nợ. */
export const DebtBreakdownList: React.FC<DebtBreakdownListProps> = ({
  title,
  rows,
  loading = false,
  className,
}) => {
  const { t } = useV2Translation();
  const items = rows ?? [];
  const name = (row: DebtGroupBreakdownRow) =>
    row.groupLabel && !isUnassignedDebtGroupKey(row.groupKey)
      ? row.groupLabel
      : row.groupBy === "vehicle"
        ? t("v2.debts.noPlate")
        : t("v2.debts.unassigned");

  return (
    <div data-testid="debt-breakdown-list" className={cn("min-w-0", className)}>
      <V2Panel title={title} className="p-3">
        {loading ? (
          <div className="h-16 animate-pulse rounded bg-muted" />
        ) : items.length === 0 ? (
          <V2EmptyState title={t("v2.debts.empty")} className="py-4" />
        ) : (
          <ul className="-mx-3 divide-y divide-border border-t border-border">
            {items.map((row) => (
              <li
                key={row.groupKey}
                className="flex min-h-[44px] items-center gap-3 px-3 py-2"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <V2Text as="span" weight="medium" truncate>
                    {name(row)}
                  </V2Text>
                  <V2Text as="span" variant="body-sm" color="muted">
                    {row.groupBy === "party"
                      ? t(
                          `v2.debts.parties.${row.partyType}`,
                          t("v2.debts.unknownParty"),
                        )
                      : t(`v2.debts.groupBy.${row.groupBy}`, row.groupBy)}
                  </V2Text>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <V2Text as="span" weight="semibold" className="tabular-nums">
                    {formatAmount(row.balanceAmount)}
                  </V2Text>
                  <V2Text
                    as="span"
                    variant="body-sm"
                    color="muted"
                    className="tabular-nums"
                  >
                    / {formatAmount(row.totalAmount)}
                  </V2Text>
                </span>
                <DebtAgingBadge days={row.maxAgingDays} />
              </li>
            ))}
          </ul>
        )}
      </V2Panel>
    </div>
  );
};
