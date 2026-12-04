import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtHorizonTone } from "../../../domain/rules/debtAging.rule";
import {
  DEBT_AGING_HORIZONS,
  type DebtAgingHorizon,
  type DebtAnalytics,
} from "../../../domain/types/debtAnalytics.types";
import { DEBT_TONE_BG, DEBT_TONE_TEXT } from "../../debtTone.styles";

export interface DebtHorizonGridProps {
  timeHorizons?: DebtAnalytics["timeHorizons"];
  loading?: boolean;
  /** Bấm thẻ để xem danh sách phiếu của mốc */
  onSelect: (horizon: DebtAgingHorizon) => void;
  className?: string;
}

/** Năm thẻ tuổi nợ không chồng lấn (≤ 7, 8–30, 31–60, 61–90, > 90 ngày): phải thu và phải trả. */
export const DebtHorizonGrid: React.FC<DebtHorizonGridProps> = ({
  timeHorizons,
  loading = false,
  onSelect,
  className,
}) => {
  const { t } = useV2Translation();
  return (
    <div
      data-testid="debt-horizon-grid"
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5",
        className,
      )}
    >
      {DEBT_AGING_HORIZONS.map((horizon) => {
        const tone = debtHorizonTone(horizon);
        const item = timeHorizons?.[horizon];
        return (
          <V2Button
            key={horizon}
            type="button"
            variant="outline"
            data-testid={`debt-horizon-${horizon}`}
            onClick={() => onSelect(horizon)}
            aria-busy={loading}
            className="h-auto min-h-[44px] flex-col items-stretch justify-start gap-2 whitespace-normal rounded-lg bg-background p-3 text-left font-normal hover:border-foreground/30"
          >
            <div className="flex items-start justify-between gap-2">
              <V2Text as="span" weight="medium">
                {t(`v2.debts.horizons.${horizon}`, horizon)}
              </V2Text>
              <V2Text
                as="span"
                variant="body-sm"
                weight="medium"
                className={cn(
                  "shrink-0 rounded px-1.5 py-0.5",
                  DEBT_TONE_BG[tone],
                  DEBT_TONE_TEXT[tone],
                )}
              >
                {t(`v2.debts.horizonBadges.${horizon}`, horizon)}
              </V2Text>
            </div>
            {loading || !item ? (
              <div className="h-10 animate-pulse rounded bg-muted" />
            ) : (
              <dl className="grid grid-cols-2 gap-1 text-xs">
                <dt className="text-muted-fg">
                  {t("v2.debts.direction.RECEIVABLE")}
                </dt>
                <dd className="text-right font-semibold tabular-nums">
                  {formatAmount(item.receivable)}
                </dd>
                <dt className="text-muted-fg">
                  {t("v2.debts.direction.PAYABLE")}
                </dt>
                <dd className="text-right font-semibold tabular-nums">
                  {formatAmount(item.payable)}
                </dd>
              </dl>
            )}
          </V2Button>
        );
      })}
    </div>
  );
};
