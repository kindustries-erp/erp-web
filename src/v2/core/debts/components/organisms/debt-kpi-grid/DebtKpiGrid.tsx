import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";
import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { V2Tone } from "@/v2/shared/constants/v2Tone";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { DebtAnalyticsSummary } from "../../../domain/types/debtAnalytics.types";
import { debtNetToneText } from "../../debtTone.styles";

export interface DebtKpiGridProps {
  summary?: DebtAnalyticsSummary;
  loading?: boolean;
  className?: string;
}

const pct = (v: number) =>
  `${v.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;
const netHint = (net: number) => {
  if (net === 0) return "netEven";
  return net < 0 ? "netPayableMore" : "netReceivableMore";
};

/** Ba thẻ: còn phải thu, còn phải trả (thanh tỷ lệ đã thu/trả trên phát sinh), chênh lệch. */
export const DebtKpiGrid: React.FC<DebtKpiGridProps> = ({
  summary: s,
  loading = false,
  className,
}) => {
  const { t } = useV2Translation();
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const busy = loading || !s;
  const net = s?.netBalance ?? 0;
  const paidBar = (
    total: number,
    rateKey: string,
    rate: number,
    color: string,
  ) => (
    <div className="flex flex-col gap-1.5">
      <V2Progress value={rate} color={color} />
      <V2Text as="span" variant="caption" color="muted">
        {`${t("v2.debts.kpi.totalOf", { amount: formatAmount(total) })} · ${t(rateKey)} ${pct(rate)}`}
      </V2Text>
    </div>
  );

  return (
    <div
      data-testid="debt-kpi-grid"
      className={cn("grid grid-cols-1 gap-3 md:grid-cols-3", className)}
    >
      <V2StatCard
        elevated
        label={t("v2.debts.kpi.remainingReceivable", "Còn phải thu")}
        icon={<ArrowDownLeft className="h-4 w-4" />}
        iconTone={V2Tone.SUCCESS}
        value={s ? formatAmount(s.remainingReceivable) : "—"}
        loading={busy}
        footer={
          s &&
          paidBar(
            s.totalReceivable,
            "v2.debts.kpi.collectionRate",
            s.collectionRate,
            colors.in,
          )
        }
      />
      <V2StatCard
        elevated
        label={t("v2.debts.kpi.remainingPayable", "Còn phải trả")}
        icon={<ArrowUpRight className="h-4 w-4" />}
        iconTone={V2Tone.WARNING}
        value={s ? formatAmount(s.remainingPayable) : "—"}
        loading={busy}
        footer={
          s &&
          paidBar(
            s.totalPayable,
            "v2.debts.kpi.paymentRate",
            s.paymentRate,
            colors.out,
          )
        }
      />
      <V2StatCard
        elevated
        label={t("v2.debts.kpi.netBalance", "Chênh lệch thu – trả")}
        icon={<Scale className="h-4 w-4" />}
        iconTone={V2Tone.NEUTRAL}
        value={s ? formatAmount(net) : "—"}
        valueClassName={debtNetToneText(net)}
        loading={busy}
        footer={
          <V2Text as="span" variant="caption" color="muted">
            {t(`v2.debts.kpi.${netHint(net)}`)}
          </V2Text>
        }
      />
    </div>
  );
};
