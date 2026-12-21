import type { Meta, StoryObj } from "@storybook/react";
import { InvoicePartnerLinesNotes } from "./InvoicePartnerLinesNotes";

const meta: Meta<typeof InvoicePartnerLinesNotes> = {
  title: "Core/Invoices/InvoicePartnerLinesNotes",
  component: InvoicePartnerLinesNotes,
};

export default meta;
type Story = StoryObj<typeof InvoicePartnerLinesNotes>;

export const ExcludedAndUnmatched: Story = {
  args: {
    notes: {
      excludedLines: { count: 37, invoiceCount: 9, totalAmount: 21_742_409 },
      unmatchedInvoices: 2,
    },
  },
};

export const ExcludedOnly: Story = {
  args: {
    notes: {
      excludedLines: { count: 2, invoiceCount: 1, totalAmount: 1_080_000 },
      unmatchedInvoices: 0,
    },
  },
};
