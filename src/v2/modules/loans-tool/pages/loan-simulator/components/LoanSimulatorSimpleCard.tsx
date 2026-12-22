import React, { useState } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2Badge,
  V2Button,
  V2Icon,
  V2NumberInput,
  V2Text,
} from "@/v2/shared/components";
import {
  AmortizationMethod,
  formatVndHelper,
  type PortfolioLoanItem,
} from "@/v2/core/loans";
import {
  AMOUNT_QUICK_CHIPS,
  LoanSimulatorQuickChips,
  TENOR_QUICK_CHIPS,
} from "./LoanSimulatorQuickChips";
import { LoanSimulatorCustomMonthlyField } from "./LoanSimulatorCustomMonthlyField";
import { LoanSimulatorPresetSelect } from "./LoanSimulatorPresetSelect";
import { LoanSimulatorSimpleAdvanced } from "./LoanSimulatorSimpleAdvanced";

interface LoanSimulatorSimpleCardProps {
  loan: PortfolioLoanItem;
  onUpdate: (id: string, patch: Partial<PortfolioLoanItem>) => void;
  className?: string;
}

export const LoanSimulatorSimpleCard: React.FC<
  LoanSimulatorSimpleCardProps
> = ({ loan, onUpdate, className = "" }) => {
  const { t } = useV2Translation();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isCustomMonthly =
    loan.amortizationMethod === AmortizationMethod.CUSTOM_MONTHLY;
  const firstMonthInterest = Math.round(
    (loan.principalAmount * (loan.annualInterestRate / 100)) / 12,
  );

  const handleToggleCustomMonthly = () => {
    if (isCustomMonthly) {
      onUpdate(loan.id, {
        amortizationMethod: AmortizationMethod.AMORTIZED,
        customMonthlyPayment: undefined,
      });
    } else {
      const suggested = Math.max(
        firstMonthInterest + 1_000_000,
        Math.round(
          loan.principalAmount / Math.max(1, loan.tenorMonths) +
            firstMonthInterest,
        ),
      );
      onUpdate(loan.id, {
        amortizationMethod: AmortizationMethod.CUSTOM_MONTHLY,
        customMonthlyPayment: loan.customMonthlyPayment || suggested,
      });
    }
  };

  return (
    <div
      data-testid="loan-simulator-simple-card"
      className={`rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-4 flex flex-col justify-between ${className}`}
    >
      <LoanSimulatorPresetSelect loanId={loan.id} onUpdate={onUpdate} />

      <div className="space-y-4">
        <div className="min-w-0">
          <V2Text variant="caption" weight="medium" className="mb-1.5 block">
            {t("v2.loans.form.principal", "Số tiền vay (VND)")}
          </V2Text>
          <V2NumberInput
            sizeVariant="md"
            value={loan.principalAmount}
            onValueChange={(val) =>
              onUpdate(loan.id, { principalAmount: val || 0 })
            }
            min={0}
            className="w-full"
          />
          {loan.principalAmount > 0 && (
            <div className="mt-1.5">
              <V2Badge
                variant="outline"
                className="font-mono text-xs font-normal text-muted-foreground"
              >
                {formatVndHelper(loan.principalAmount)}
              </V2Badge>
            </div>
          )}
          <LoanSimulatorQuickChips
            options={AMOUNT_QUICK_CHIPS}
            currentValue={loan.principalAmount}
            onSelect={(val) => onUpdate(loan.id, { principalAmount: val })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="min-w-0">
            <V2Text variant="caption" weight="medium" className="mb-1.5 block">
              {t("v2.loans.form.rate", "Lãi suất (%/năm)")}
            </V2Text>
            <V2NumberInput
              sizeVariant="md"
              value={loan.annualInterestRate}
              onValueChange={(val) =>
                onUpdate(loan.id, { annualInterestRate: val ?? 0 })
              }
              min={0}
              max={100}
              decimals={2}
              className="w-full"
            />
          </div>

          <div className="min-w-0">
            <V2Text variant="caption" weight="medium" className="mb-1.5 block">
              {t("v2.loans.form.tenor", "Thời hạn (Số tháng)")}
            </V2Text>
            <V2NumberInput
              sizeVariant="md"
              value={loan.tenorMonths}
              onValueChange={(val) =>
                onUpdate(loan.id, { tenorMonths: Math.max(1, val || 1) })
              }
              min={1}
              max={360}
              className="w-full"
            />
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <V2Text variant="caption" color="muted">
              {t("v2.loans.simulator.quickTenorLabel", "Chọn nhanh thời gian:")}
            </V2Text>
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleToggleCustomMonthly}
              className="text-primary px-1.5 h-6 text-xs font-medium"
            >
              {isCustomMonthly
                ? t(
                    "v2.loans.simulator.customMonthlyOff",
                    "Quay lại tính theo số tháng",
                  )
                : t(
                    "v2.loans.simulator.customMonthlyToggle",
                    "Tự nhập số tiền trả mỗi tháng",
                  )}
            </V2Button>
          </div>
          {!isCustomMonthly && (
            <LoanSimulatorQuickChips
              options={TENOR_QUICK_CHIPS}
              currentValue={loan.tenorMonths}
              onSelect={(val) => onUpdate(loan.id, { tenorMonths: val })}
            />
          )}
          {isCustomMonthly && (
            <LoanSimulatorCustomMonthlyField
              loan={loan}
              firstMonthInterest={firstMonthInterest}
              onUpdate={onUpdate}
            />
          )}
        </div>
      </div>

      <div className="pt-1 border-t border-border/60">
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowAdvanced((v) => !v)}
          leftIcon={<V2Icon icon={SlidersHorizontal} size={14} />}
          rightIcon={
            <V2Icon icon={showAdvanced ? ChevronUp : ChevronDown} size={14} />
          }
          className="text-muted-foreground hover:text-foreground px-2"
        >
          {showAdvanced
            ? t(
                "v2.loans.simulator.hideAdvancedOptions",
                "Thu gọn tùy chọn nâng cao",
              )
            : t(
                "v2.loans.simulator.advancedOptions",
                "Tùy chọn nâng cao (Ngân hàng, ngày trả, cách tính lãi)",
              )}
        </V2Button>

        {showAdvanced && (
          <LoanSimulatorSimpleAdvanced loan={loan} onUpdate={onUpdate} />
        )}
      </div>
    </div>
  );
};
LoanSimulatorSimpleCard.displayName = "LoanSimulatorSimpleCard";
