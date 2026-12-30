import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatMillion } from "@/v2/shared/utils/v2Million";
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

/** Năm thẻ gọn, tuổi nợ không chồng lấn (≤ 7, 8–30, 31–60, 61–90, > 90 ngày): phải thu và phải trả, đơn vị triệu đồng. */
export const DebtHorizonGrid: React.FC<DebtHorizonGridProps> = ({
  timeHorizons,
  loading = false,
  onSelect,
  className,
}) => {
  const { t } = useV2Translation();
  const million = (value: number) =>
    t("v2.debts.overview.million", { value: formatMillion(value) });
  return (
    <div
      data-testid="debt-horizon-grid"
      className={cn("grid grid-cols-2 gap-2 sm:grid-cols-5", className)}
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
            title={t(`v2.debts.horizons.${horizon}`, horizon)}
            onClick={() => onSelect(horizon)}
            aria-busy={loading}
            className="h-auto min-h-[44px] flex-col items-stretch justify-start gap-1 whitespace-normal rounded-lg bg-background p-2.5 text-left font-normal last:col-span-2 hover:bg-muted sm:last:col-span-1"
          >
            <div className="flex flex-col items-start gap-1">
              <V2Text as="span" variant="body-sm" weight="semibold">
                {t(`v2.debts.horizonShort.${horizon}`, horizon)}
              </V2Text>
              <V2Text
                as="span"
                variant="caption"
                weight="medium"
                className={cn(
                  "shrink-0 rounded px-1.5",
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
                  {million(item.receivable)}
                </dd>
                <dt className="text-muted-fg">
                  {t("v2.debts.direction.PAYABLE")}
                </dt>
                <dd className="text-right font-semibold tabular-nums">
                  {million(item.payable)}
                </dd>
              </dl>
            )}
          </V2Button>
        );
      })}
    </div>
  );
};
