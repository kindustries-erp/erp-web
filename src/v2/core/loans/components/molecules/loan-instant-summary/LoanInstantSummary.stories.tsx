import type { Meta, StoryObj } from "@storybook/react";
import { LoanInstantSummary } from "./LoanInstantSummary";

const meta: Meta<typeof LoanInstantSummary> = {
  title: "Core/Loans/LoanInstantSummary",
  component: LoanInstantSummary,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LoanInstantSummary>;

export const Default: Story = {
  args: {
    monthlyAverage: 13_636_702,
    firstMonthDue: 13_636_702,
    totalPrincipal: 300_000_000,
    totalInterest: 27_280_859,
    totalRepayment: 327_280_859,
  },
};

export const Embedded: Story = {
  args: {
    ...Default.args,
    embedded: true,
  },
};
