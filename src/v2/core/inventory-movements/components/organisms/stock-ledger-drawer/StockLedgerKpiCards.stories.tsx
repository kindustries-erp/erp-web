import type { Meta, StoryObj } from "@storybook/react";
import { StockLedgerKpiCards } from "./StockLedgerKpiCards";
import type { StockLedgerTotals } from "./stockLedgerCalculator";

const meta: Meta<typeof StockLedgerKpiCards> = {
  title: "V2/core/inventory-movements/StockLedgerKpiCards",
  component: StockLedgerKpiCards,
  args: {
    totals: {
      totalInQty: 10,
      totalOutQty: 5,
      totalTransferQty: 0,
      finalBalanceQty: 5,
    } as StockLedgerTotals,
  },
};
export default meta;

type Story = StoryObj<typeof StockLedgerKpiCards>;
export const Default: Story = {};
export const Loading: Story = { args: { isLoading: true } };
