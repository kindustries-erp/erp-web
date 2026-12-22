import type { Meta, StoryObj } from "@storybook/react";
import { mockInvoice } from "../invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceRelatedSection } from "./InvoiceRelatedSection";

const meta: Meta<typeof InvoiceRelatedSection> = {
  title: "Core/Invoices/InvoiceRelatedSection",
  component: InvoiceRelatedSection,
  args: {
    onOpenInvoice: () => undefined,
    matching: {
      onMatch: () => undefined,
      onOpenMatching: () => undefined,
      onUnmatch: () => undefined,
    },
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceRelatedSection>;

export const Adjusted: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      taxInvoiceStatus: 5,
      relations: [
        {
          role: "ADJUSTED_BY",
          id: "b",
          invoiceNo: "1830",
          totalAmount: -51607,
          matchId: "m",
        },
      ],
    },
  },
};
export const WaitingMatch: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      taxInvoiceStatus: 3,
      total: -51607,
      relations: [{ role: "ADJUSTS", id: "o", invoiceNo: "1827" }],
    },
  },
};
export const UnknownOriginal: Story = {
  args: { invoice: { ...mockInvoice, taxInvoiceStatus: 3 } },
};
export const Replaced: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      taxInvoiceStatus: 4,
      relations: [{ role: "REPLACED_BY", id: "c", invoiceNo: "1745" }],
    },
  },
};
