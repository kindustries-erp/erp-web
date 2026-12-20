import React, { useMemo } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2NumberInput, V2Text } from "@/v2/shared/components";
import {
  AmortizationMethod,
  formatVndCurrency,
  generateAmortizationSchedule,
  type PortfolioLoanItem,
} from "@/v2/core/loans";

interface LoanSimulatorCustomMonthlyFieldProps {
  loan: PortfolioLoanItem;
  firstMonthInterest: number;
  onUpdate: (id: string, patch: Partial<PortfolioLoanItem>) => void;
}

export const LoanSimulatorCustomMonthlyField: React.FC<
  LoanSimulatorCustomMonthlyFieldProps
> = ({ loan, firstMonthInterest, onUpdate }) => {
  const { t } = useV2Translation();

  const customSim = useMemo(() => {
    if (!loan.customMonthlyPayment || loan.customMonthlyPayment <= 0) {
      return null;
    }
    return generateAmortizationSchedule({
      principalAmount: loan.principalAmount,
      annualInterestRate: loan.annualInterestRate,
      tenorMonths: loan.tenorMonths,
      amortizationMethod: AmortizationMethod.CUSTOM_MONTHLY,
      customMonthlyPayment: loan.customMonthlyPayment,
      startDate: loan.startDate,
    });
  }, [
    loan.principalAmount,
    loan.annualInterestRate,
    loan.tenorMonths,
    loan.customMonthlyPayment,
    loan.startDate,
  ]);

  return (
    <div className="mt-2 space-y-1.5">
      <V2Text variant="caption" weight="medium" className="block">
        {t(
          "v2.loans.simulator.customMonthlyLabel",
          "Số tiền muốn trả mỗi tháng (VNĐ)",
        )}
      </V2Text>
      <V2NumberInput
        sizeVariant="md"
        value={loan.customMonthlyPayment ?? null}
        onValueChange={(val) =>
          onUpdate(loan.id, { customMonthlyPayment: val || 0 })
        }
        min={0}
        className="w-full"
      />
      {(loan.customMonthlyPayment ?? 0) <= firstMonthInterest ? (
        <V2Text variant="caption" className="text-warn-fg block">
          {t("v2.loans.simulator.customMonthlyTooLow", {
            interest: formatVndCurrency(firstMonthInterest),
          })}
        </V2Text>
      ) : (
        customSim && (
          <V2Text variant="caption" color="muted" className="block">
            {t("v2.loans.simulator.customMonthlyEstimatedMonths", {
              months: customSim.tenorMonths,
            })}
          </V2Text>
        )
      )}
    </div>
  );
};
LoanSimulatorCustomMonthlyField.displayName = "LoanSimulatorCustomMonthlyField";
