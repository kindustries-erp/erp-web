import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtExcessTotal } from "../../../domain/rules/debtExcess.rule";
import {
  DEBT_EXCESS_KINDS,
  type DebtAnalyticsSummary,
  type DebtExcessKind,
} from "../../../domain/types/debtAnalytics.types";

export interface DebtExcessGridProps {
  summary?: DebtAnalyticsSummary;
  loading?: boolean;
  /** Bấm thẻ để xem danh sách phiếu */
  onSelect: (kind: DebtExcessKind) => void;
  className?: string;
}

/** Ba thẻ thu dư, chi dư, chi vượt phần NCC. Không có phiếu nào thì thẻ vẫn hiện nhưng không bấm được. */
export const DebtExcessGrid: React.FC<DebtExcessGridProps> = ({
  summary,
  loading = false,
  onSelect,
  className,
}) => {
  const { t } = useV2Translation();
  return (
    <div
      data-testid="debt-excess-grid"
      className={cn("grid grid-cols-1 gap-3 sm:grid-cols-3", className)}
    >
      {DEBT_EXCESS_KINDS.map((kind) => {
        const total = loading ? null : debtExcessTotal(summary, kind);
        return (
          <V2Button
            key={kind}
            type="button"
            variant="outline"
            data-testid={`debt-excess-${kind}`}
            disabled={!total?.count}
            onClick={() => onSelect(kind)}
            aria-busy={loading}
            className="h-auto min-h-[44px] flex-col items-stretch justify-start gap-2 whitespace-normal rounded-lg bg-background p-4 text-left font-normal hover:border-foreground disabled:opacity-100"
          >
            <V2Text as="span" className="text-muted-fg">
              {t(`v2.debts.excess.kinds.${kind}`)}
            </V2Text>
            {total ? (
              <>
                <V2Text
                  as="span"
                  className="text-2xl font-semibold tabular-nums"
                >
                  {formatAmount(total.amount)}
                </V2Text>
                <V2Text as="span" variant="caption" className="text-muted-fg">
                  {t("v2.debts.excess.count", {
                    defaultValue: "{{count}} phiếu",
                    count: total.count,
                  })}
                  {" · "}
                  {t(`v2.debts.excess.hints.${kind}`)}
                </V2Text>
              </>
            ) : (
              <V2Skeleton className="h-12" />
            )}
          </V2Button>
        );
      })}
    </div>
  );
};
