import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { DebtTopList } from "./DebtTopList";

const meta: Meta<typeof DebtTopList> = {
  title: "Core/Debts/DebtTopList",
  component: DebtTopList,
  tags: ["autodocs"],
  args: {
    title: "Phải thu nhiều nhất",
    items: [
      {
        groupBy: "vehicle",
        groupKey: "30A12345",
        licensePlates: ["30A12345"],
        accountKey: "MAIN",
        partnerCode: "30A12345",
        partnerName: "",
        totalAmount: 25_000_000,
        balanceAmount: 18_000_000,
        overdueAmount: 9_000_000,
        maxAgingDays: 120,
        caseCount: 3,
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof DebtTopList>;

export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
