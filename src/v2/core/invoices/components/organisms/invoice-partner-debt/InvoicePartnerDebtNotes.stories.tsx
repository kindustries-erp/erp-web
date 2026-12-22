import type { Meta, StoryObj } from "@storybook/react";
import "../../../locales/invoices.locale";
import { InvoicePartnerDebtNotes } from "./InvoicePartnerDebtNotes";
import { partnerDebtFixture } from "./invoicePartnerDebt.fixture";

const meta: Meta<typeof InvoicePartnerDebtNotes> = {
  title: "Core/Invoices/InvoicePartnerDebtNotes",
  component: InvoicePartnerDebtNotes,
  args: { notes: partnerDebtFixture.notes, direction: "OUT" },
};

export default meta;
type Story = StoryObj<typeof InvoicePartnerDebtNotes>;

export const Receivable: Story = {};
export const AllNotesPayable: Story = {
  args: {
    direction: "IN",
    notes: {
      ...partnerDebtFixture.notes,
      inactiveInvoices: { count: 2, amount: 5_557_055 },
      offsetImbalance: -500_000,
    },
  },
};
