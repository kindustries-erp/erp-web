import React, { useDeferredValue, useMemo } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Text } from "@/v2/shared/components";
import {
  AmortizationMethod,
  formatVndCurrency,
  generateAmortizationSchedule,
} from "@/v2/core/loans";
import type { LoanFormValues } from "./LoanFormDrawer.type";

interface LoanFormPreviewBoxProps {
  values: LoanFormValues;
}

export const LoanFormPreviewBox: React.FC<LoanFormPreviewBoxProps> = ({
  values,
}) => {
  const { t } = useV2Translation();
  const deferredValues = useDeferredValue(values);

  const preview = useMemo(() => {
    if (
      !deferredValues.principalAmount ||
      deferredValues.principalAmount <= 0 ||
      !deferredValues.tenorMonths ||
      deferredValues.tenorMonths <= 0
    ) {
      return null;
    }
    return generateAmortizationSchedule({
      principalAmount: deferredValues.principalAmount,
      annualInterestRate: deferredValues.annualInterestRate ?? 0,
      tenorMonths: deferredValues.tenorMonths,
      amortizationMethod:
        deferredValues.amortizationMethod || AmortizationMethod.AMORTIZED,
      startDate:
        deferredValues.startDate || new Date().toISOString().split("T")[0],
    });
  }, [
    deferredValues.principalAmount,
    deferredValues.annualInterestRate,
    deferredValues.tenorMonths,
    deferredValues.amortizationMethod,
    deferredValues.startDate,
  ]);

  if (!preview) return null;

  return (
    <div
      data-testid="loan-form-live-preview"
      className="rounded-xl border border-primary/25 bg-primary/5 p-3 space-y-1"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <V2Text variant="caption" color="muted">
          {t("v2.loans.drawer.previewLabel", "Dự kiến trả mỗi tháng:")}
        </V2Text>
        <V2Text
          as="span"
          variant="body"
          weight="bold"
          className="font-mono tabular-nums text-foreground"
        >
          {formatVndCurrency(preview.monthlyPaymentEstimate)}
        </V2Text>
      </div>
      <V2Text variant="caption" color="muted" className="block text-[11px]">
        {t("v2.loans.drawer.previewFirstMonth", "Tháng đầu")}:{" "}
        {formatVndCurrency(
          preview.schedule[0]?.totalPaymentDue ??
            preview.monthlyPaymentEstimate,
        )}{" "}
        · {t("v2.loans.drawer.previewTotalInterest", "Tổng lãi")}:{" "}
        {formatVndCurrency(preview.totalInterestDue)}
      </V2Text>
    </div>
  );
};
LoanFormPreviewBox.displayName = "LoanFormPreviewBox";
