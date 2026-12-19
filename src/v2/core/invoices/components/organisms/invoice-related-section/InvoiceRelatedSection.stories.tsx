import type { Meta, StoryObj } from "@storybook/react";
import { mockInvoice } from "../invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceRelatedSection } from "./InvoiceRelatedSection";

const meta: Meta<typeof InvoiceRelatedSection> = {
  title: "Core/Invoices/InvoiceRelatedSection",
  component: InvoiceRelatedSection,
  args: { onOpenInvoice: () => undefined },
};

export default meta;
type Story = StoryObj<typeof InvoiceRelatedSection>;

export const Adjusted: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      taxInvoiceStatus: 5,
      adjustedTotalAmount: 100000,
      relations: [
        {
          role: "ADJUSTED_BY",
          id: "b",
          invoiceNo: "1830",
          totalAmount: -51607,
        },
      ],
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
