import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { AmortizationMethod, type PortfolioLoanItem } from "@/v2/core/loans";
import { LoanSimulatorCustomMonthlyField } from "./LoanSimulatorCustomMonthlyField";

const meta: Meta<typeof LoanSimulatorCustomMonthlyField> = {
  title: "Modules/Loans/LoanSimulatorCustomMonthlyField",
  component: LoanSimulatorCustomMonthlyField,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LoanSimulatorCustomMonthlyField>;

const Controlled = () => {
  const [loan, setLoan] = React.useState<PortfolioLoanItem>({
    id: "loan-1",
    name: "Khoản vay tùy chỉnh",
    enabled: true,
    principalAmount: 100_000_000,
    annualInterestRate: 12,
    tenorMonths: 24,
    amortizationMethod: AmortizationMethod.CUSTOM_MONTHLY,
    customMonthlyPayment: 10_000_000,
    startDate: "2026-12-20",
  });

  return (
    <div className="max-w-md">
      <LoanSimulatorCustomMonthlyField
        loan={loan}
        firstMonthInterest={1_000_000}
        onUpdate={(_id, patch) => setLoan((prev) => ({ ...prev, ...patch }))}
      />
    </div>
  );
};

export const Default: Story = {
  render: () => <Controlled />,
};
