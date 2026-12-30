import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { cashflowMonthsFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowMonthChart } from "./CashflowMonthChart";

const meta: Meta<typeof CashflowMonthChart> = {
  title: "Core/CashflowVouchers/CashflowMonthChart",
  component: CashflowMonthChart,
  tags: ["autodocs"],
  args: { months: cashflowMonthsFixture, onSelectMonth: () => undefined },
};

export default meta;
type Story = StoryObj<typeof CashflowMonthChart>;

export const Default: Story = {};
export const Loading: Story = { args: { months: undefined, loading: true } };
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
