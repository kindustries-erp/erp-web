import type { Meta, StoryObj } from "@storybook/react";

import { CashflowInvoiceSuggestions } from "./CashflowInvoiceSuggestions";

const meta: Meta<typeof CashflowInvoiceSuggestions> = {
  title: "V2/Core/CashflowVouchers/CashflowInvoiceSuggestions",
  component: CashflowInvoiceSuggestions,
  args: { onLink: () => {}, search: "", onSearchChange: () => {} },
};
export default meta;

type Story = StoryObj<typeof CashflowInvoiceSuggestions>;

export const Empty: Story = { args: { suggestions: [] } };

export const Loading: Story = { args: { suggestions: [], loading: true } };

export const NotFound: Story = { args: { suggestions: [], search: "abc" } };

export const WithSuggestions: Story = {
  args: {
    suggestions: [
      {
        invoiceId: "i1",
        code: "HD-1",
        invoiceNo: "12",
        issueDate: "2026-11-01",
        amount: 1500000,
        score: 80,
        reasons: ["AMOUNT_EXACT", "PARTNER"],
      },
    ],
  },
};
