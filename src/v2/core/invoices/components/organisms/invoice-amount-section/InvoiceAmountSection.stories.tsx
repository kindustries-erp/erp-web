import type { Meta, StoryObj } from "@storybook/react";
import { mockInvoice } from "../invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceAmountSection } from "./InvoiceAmountSection";

const meta: Meta<typeof InvoiceAmountSection> = {
  title: "Core/Invoices/InvoiceAmountSection",
  component: InvoiceAmountSection,
  args: { invoice: { ...mockInvoice, paid: 51_607 } },
};

export default meta;
type Story = StoryObj<typeof InvoiceAmountSection>;

const relations = [
  {
    role: "ADJUSTED_BY" as const,
    id: "a",
    invoiceNo: "1840",
    totalAmount: -51_607,
    matchId: "m",
  },
];

export const Plain: Story = {};
export const Adjusted: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      adjustmentAmount: -51_607,
      effectiveAmount: 100_000,
      relations,
    },
  },
};
export const Overpaid: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      paid: 151_607,
      adjustmentAmount: -51_607,
      effectiveAmount: 100_000,
      relations,
    },
  },
};
