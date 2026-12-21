import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { AmortizationMethod, type PortfolioLoanItem } from "@/v2/core/loans";
import { LoanSimulatorSimpleCard } from "./LoanSimulatorSimpleCard";

const meta: Meta<typeof LoanSimulatorSimpleCard> = {
  title: "Modules/Loans/LoanSimulatorSimpleCard",
  component: LoanSimulatorSimpleCard,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LoanSimulatorSimpleCard>;

const Controlled = () => {
  const [loan, setLoan] = React.useState<PortfolioLoanItem>({
    id: "loan-1",
    name: "Khoản vay dự kiến",
    enabled: true,
    principalAmount: 500_000_000,
    annualInterestRate: 8.5,
    tenorMonths: 24,
    amortizationMethod: AmortizationMethod.AMORTIZED,
    startDate: "2026-12-20",
    lenderName: "VCB",
  });

  return (
    <div className="max-w-xl">
      <LoanSimulatorSimpleCard
        loan={loan}
        onUpdate={(_id, patch) => setLoan((prev) => ({ ...prev, ...patch }))}
      />
    </div>
  );
};

export const Default: Story = {
  render: () => <Controlled />,
};
