import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowDashboardSummary } from "../../../domain/types/cashflowVoucher.types";

export interface CashflowKpiGridProps {
  summary?: CashflowDashboardSummary;
  loading?: boolean;
  className?: string;
}

const CARDS = [
  "receiptPaid",
  "paymentPaid",
  "netPaid",
  "receiptExpected",
  "paymentExpected",
] as const;

/** Năm thẻ: đã thu, đã chi, ròng (âm tô đỏ), dự thu, dự chi; dòng chú thích số phiếu. */
export const CashflowKpiGrid: React.FC<CashflowKpiGridProps> = ({
  summary,
  loading = false,
  className,
}) => {
  const { t } = useV2Translation();
  const value = (key: (typeof CARDS)[number]) => {
    if (!summary) return "—";
    const text = formatAmount(summary[key]);
    if (key !== "netPaid") return text;
    return (
      <V2Text
        as="span"
        className={summary.netPaid < 0 ? "text-down-fg" : "text-up-fg"}
      >
        {text}
      </V2Text>
    );
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        data-testid="cashflow-kpi-grid"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {CARDS.map((key) => (
          <div key={key} data-testid={`cashflow-kpi-${key}`}>
            <V2StatCard
              label={t(`v2.cashflowVouchers.kpi.${key}`)}
              value={value(key)}
              loading={loading}
            />
          </div>
        ))}
      </div>
      {summary && (
        <V2Text variant="caption" color="muted">
          {t("v2.cashflowVouchers.kpi.voucherCount", {
            count: summary.voucherCount,
          })}
        </V2Text>
      )}
    </div>
  );
};
