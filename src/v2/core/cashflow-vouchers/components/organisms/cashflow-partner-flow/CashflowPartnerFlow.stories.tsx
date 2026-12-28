import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import { CashflowPartnerFlow } from "./CashflowPartnerFlow";
import type { CashflowPartnerFlowProps } from "./CashflowPartnerFlow.type";
import { cashflowPartnerFlowFixture } from "./cashflowPartnerFlow.fixture";

const noop = () => undefined;

const Demo = (args: CashflowPartnerFlowProps) => {
  const [query, setQuery] = React.useState(args.query);
  return (
    <CashflowPartnerFlow
      {...args}
      query={query}
      onQueryChange={(patch) => setQuery((q) => ({ ...q, ...patch }))}
    />
  );
};

const meta: Meta<typeof CashflowPartnerFlow> = {
  title: "Core/CashflowVouchers/CashflowPartnerFlow",
  component: CashflowPartnerFlow,
  args: {
    data: cashflowPartnerFlowFixture,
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
    query: { search: "", flow: "ALL", sort: "size", page: 1, pageSize: 20 },
    onQueryChange: noop,
    onOpenPartner: noop,
  },
  render: (args) => <Demo {...args} />,
};

export default meta;
type Story = StoryObj<typeof CashflowPartnerFlow>;

export const Default: Story = {};
export const Loading: Story = { args: { data: undefined, isLoading: true } };
export const ErrorState: Story = { args: { data: undefined, isError: true } };
