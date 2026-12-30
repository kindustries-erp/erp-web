import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { DebtAgingChart } from "./DebtAgingChart";

const pair = (receivable: number, payable: number) => ({
  receivable,
  payable,
  net: receivable - payable,
});

const meta: Meta<typeof DebtAgingChart> = {
  title: "Core/Debts/DebtAgingChart",
  component: DebtAgingChart,
  tags: ["autodocs"],
  args: {
    timeHorizons: {
      nextWeekDue: pair(12_000_000, 3_000_000),
      nextMonthDue: pair(45_000_000, 20_000_000),
      overdue31To60: pair(30_000_000, 15_000_000),
      overdue61To90: pair(8_000_000, 2_000_000),
      criticalOverdue90Plus: pair(60_000_000, 9_000_000),
    },
  },
};

export default meta;
type Story = StoryObj<typeof DebtAgingChart>;

export const Default: Story = {};
export const Loading: Story = {
  args: { timeHorizons: undefined, loading: true },
};
