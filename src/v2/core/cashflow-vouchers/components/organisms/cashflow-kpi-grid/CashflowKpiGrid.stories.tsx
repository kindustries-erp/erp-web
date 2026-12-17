import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { cashflowSummaryFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowKpiGrid } from "./CashflowKpiGrid";

const meta: Meta<typeof CashflowKpiGrid> = {
  title: "Core/CashflowVouchers/CashflowKpiGrid",
  component: CashflowKpiGrid,
  tags: ["autodocs"],
  args: { summary: cashflowSummaryFixture },
};

export default meta;
type Story = StoryObj<typeof CashflowKpiGrid>;

export const Default: Story = {};

/** Ròng âm tô đỏ. */
export const NegativeNet: Story = {
  args: {
    summary: { ...cashflowSummaryFixture, netPaid: -12_500_000 },
  },
};

export const Loading: Story = { args: { summary: undefined, loading: true } };
