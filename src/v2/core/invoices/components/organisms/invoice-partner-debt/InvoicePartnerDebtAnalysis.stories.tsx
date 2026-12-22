import type { Meta, StoryObj } from "@storybook/react";
import { InvoicePartnerDebtAnalysis } from "./InvoicePartnerDebtAnalysis";
import { partnerDebtFixture } from "./invoicePartnerDebt.fixture";

const meta: Meta<typeof InvoicePartnerDebtAnalysis> = {
  title: "Core/Invoices/InvoicePartnerDebtAnalysis",
  component: InvoicePartnerDebtAnalysis,
  args: { data: partnerDebtFixture, direction: "OUT" },
};

export default meta;
type Story = StoryObj<typeof InvoicePartnerDebtAnalysis>;

export const Receivable: Story = {};
export const Payable: Story = { args: { direction: "IN" } };
export const Empty: Story = {
  args: {
    data: {
      ...partnerDebtFixture,
      totals: { invoiceCount: 0, invoiced: 0, collected: 0, remaining: 0 },
      months: [],
    },
  },
};
