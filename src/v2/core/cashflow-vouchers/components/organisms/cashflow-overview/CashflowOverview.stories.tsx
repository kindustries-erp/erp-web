import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import { CashflowOverview } from "./CashflowOverview";
import { cashflowOverviewFixture } from "./cashflowOverview.fixture";

const noop = () => undefined;

const meta: Meta<typeof CashflowOverview> = {
  title: "Core/CashflowVouchers/CashflowOverview",
  component: CashflowOverview,
  args: {
    data: cashflowOverviewFixture,
    isLoading: false,
    isError: false,
    onRetry: noop,
    period: "2026-12",
    range: {
      from: "2026-12-01",
      to: "2026-12-26",
      compareFrom: "2026-11-01",
      compareTo: "2026-11-26",
    },
    onPeriodChange: noop,
    sources: ["BANK", "CASH"],
    onOpenMonth: noop,
    onOpenPurpose: noop,
    onOpenUnclassified: noop,
    onOpenAccount: noop,
    onOpenVoucher: noop,
    onOpenPartners: noop,
  },
};

export default meta;
type Story = StoryObj<typeof CashflowOverview>;

export const Default: Story = {};
export const Loading: Story = { args: { data: undefined, isLoading: true } };
export const ErrorState: Story = { args: { data: undefined, isError: true } };
