import React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Combobox, V2Text } from "@/v2/shared/components";
import {
  findLoanPresetById,
  getLoanPresetOptions,
  type PortfolioLoanItem,
} from "@/v2/core/loans";

interface LoanSimulatorPresetSelectProps {
  loanId: string;
  onUpdate: (id: string, patch: Partial<PortfolioLoanItem>) => void;
}

export const LoanSimulatorPresetSelect: React.FC<
  LoanSimulatorPresetSelectProps
> = ({ loanId, onUpdate }) => {
  const { t } = useV2Translation();
  const presetOptions = getLoanPresetOptions(t);

  return (
    <div>
      <V2Text variant="caption" weight="medium" className="mb-1.5 block">
        {t("v2.loans.presets.label", "Gói vay mẫu (Chọn nhanh)")}
      </V2Text>
      <V2Combobox
        placeholder={t(
          "v2.loans.presets.placeholder",
          "⚡ Chọn gói vay mẫu để điền nhanh...",
        )}
        options={presetOptions}
        value=""
        onValueChange={(val) => {
          if (!val) return;
          const preset = findLoanPresetById(val);
          if (preset) {
            onUpdate(loanId, {
              name: preset.name,
              principalAmount: preset.principalAmount,
              annualInterestRate: preset.annualInterestRate,
              tenorMonths: preset.tenorMonths,
              amortizationMethod: preset.amortizationMethod,
              lenderName: preset.lenderName,
              customMonthlyPayment: undefined,
            });
          }
        }}
        className="w-full"
      />
    </div>
  );
};
LoanSimulatorPresetSelect.displayName = "LoanSimulatorPresetSelect";
