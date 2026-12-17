import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { DebtAnalyticsSummary } from "../../../domain/types/debtAnalytics.types";
import { debtNetToneText } from "../../debtTone.styles";

export interface DebtKpiGridProps {
  summary?: DebtAnalyticsSummary;
  loading?: boolean;
  className?: string;
}

const pct = (v: number) => `${Math.round(v * 10) / 10}%`;

/** Ba thẻ: còn phải thu, còn phải trả, chênh lệch. Dòng phụ ghi phát sinh và tỷ lệ đã thu/trả. */
export const DebtKpiGrid: React.FC<DebtKpiGridProps> = ({
  summary,
  loading = false,
  className,
}) => {
  const { t } = useV2Translation();
  const s = summary;
  const busy = loading || !s;
  const sub = (total: number, rateKey: string, rate: number) =>
    `${t("v2.debts.kpi.totalOf", {
      defaultValue: "Phát sinh {{amount}}",
      amount: formatAmount(total),
    })} · ${t(rateKey)} ${pct(rate)}`;
  const net = s?.netBalance ?? 0;

  return (
    <div
      data-testid="debt-kpi-grid"
      className={cn("grid grid-cols-1 gap-3 sm:grid-cols-3", className)}
    >
      <V2StatCard
        label={t("v2.debts.kpi.remainingReceivable", "Còn phải thu")}
        value={s ? formatAmount(s.remainingReceivable) : "—"}
        loading={busy}
        trend={
          s && {
            direction: "flat",
            label: sub(
              s.totalReceivable,
              "v2.debts.kpi.collectionRate",
              s.collectionRate,
            ),
          }
        }
      />
      <V2StatCard
        label={t("v2.debts.kpi.remainingPayable", "Còn phải trả")}
        value={s ? formatAmount(s.remainingPayable) : "—"}
        loading={busy}
        trend={
          s && {
            direction: "flat",
            label: sub(
              s.totalPayable,
              "v2.debts.kpi.paymentRate",
              s.paymentRate,
            ),
          }
        }
      />
      <V2StatCard
        label={t("v2.debts.kpi.netBalance", "Chênh lệch thu – trả")}
        value={
          s ? (
            <V2Text as="span" className={debtNetToneText(net)}>
              {formatAmount(net)}
            </V2Text>
          ) : (
            "—"
          )
        }
        loading={busy}
      />
    </div>
  );
};
