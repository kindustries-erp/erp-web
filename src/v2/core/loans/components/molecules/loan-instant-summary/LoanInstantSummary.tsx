import React from "react";
import { Sparkles } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Badge, V2Icon, V2Text } from "@/v2/shared/components";
import { formatVndCurrency } from "../../../domain/rules/loan-format.rule";

export interface LoanInstantSummaryProps {
  monthlyAverage: number;
  firstMonthDue: number;
  totalPrincipal: number;
  totalInterest: number;
  totalRepayment: number;
  embedded?: boolean;
  className?: string;
}

export const LoanInstantSummary: React.FC<LoanInstantSummaryProps> = ({
  monthlyAverage,
  firstMonthDue,
  totalPrincipal,
  totalInterest,
  totalRepayment,
  embedded = false,
  className = "",
}) => {
  const { t } = useV2Translation();

  if (totalRepayment <= 0) return null;

  const principalPct = Math.round((totalPrincipal / totalRepayment) * 100);
  const interestPct = Math.max(0, 100 - principalPct);

  return (
    <div
      data-testid="loan-instant-summary"
      className={`${
        embedded
          ? "space-y-3"
          : "rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5 space-y-3.5"
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <V2Icon icon={Sparkles} size={15} className="text-primary shrink-0" />
          <V2Text variant="caption" weight="semibold" className="text-primary">
            {t("v2.loans.simulator.instantSummaryTitle", "Kết quả ước tính")}
          </V2Text>
        </div>
        <V2Badge
          variant="outline"
          className="text-xs font-medium tabular-nums text-foreground/90"
        >
          {t("v2.loans.simulator.instantFirstMonthNote", "Tháng đầu")}:{" "}
          {formatVndCurrency(firstMonthDue)}
        </V2Badge>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <V2Text variant="body-sm" color="muted">
          {t(
            "v2.loans.simulator.instantMonthlySentence",
            "Mỗi tháng bạn cần trả khoảng",
          )}
        </V2Text>
        <V2Text
          as="span"
          variant="h2"
          className="text-2xl sm:text-[28px] leading-tight font-bold tracking-tight tabular-nums text-foreground"
        >
          {formatVndCurrency(monthlyAverage)}
        </V2Text>
      </div>

      <div className="space-y-2 pt-0.5">
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-muted flex"
          aria-label={`${principalPct}% / ${interestPct}%`}
        >
          <div
            className="h-full bg-up-fg transition-all duration-300"
            style={{ width: `${principalPct}%` }}
          />
          <div
            className="h-full bg-warn-fg transition-all duration-300"
            style={{ width: `${interestPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-up-fg shrink-0" />
              <V2Text as="span" variant="caption" color="muted">
                {t("v2.loans.simulator.instantPrincipalRatio", "Tiền gốc")}:{" "}
                <strong className="font-semibold text-foreground">
                  {principalPct}%
                </strong>{" "}
                ({formatVndCurrency(totalPrincipal)})
              </V2Text>
            </div>
            <div className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-warn-fg shrink-0" />
              <V2Text as="span" variant="caption" color="muted">
                {t("v2.loans.simulator.instantInterestRatio", "Tiền lãi")}:{" "}
                <strong className="font-semibold text-foreground">
                  {interestPct}%
                </strong>{" "}
                ({formatVndCurrency(totalInterest)})
              </V2Text>
            </div>
          </div>
          <V2Text
            variant="caption"
            color="muted"
            className="tabular-nums shrink-0"
          >
            {t("v2.loans.kpi.totalObligation", "Tổng tiền phải trả")}:{" "}
            <strong className="font-semibold text-foreground">
              {formatVndCurrency(totalRepayment)}
            </strong>
          </V2Text>
        </div>
      </div>
    </div>
  );
};
LoanInstantSummary.displayName = "LoanInstantSummary";
