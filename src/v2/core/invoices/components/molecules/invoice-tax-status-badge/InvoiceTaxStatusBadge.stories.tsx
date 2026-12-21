import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceTaxStatusBadge } from "./InvoiceTaxStatusBadge";

const meta: Meta<typeof InvoiceTaxStatusBadge> = {
  title: "Core/Invoices/InvoiceTaxStatusBadge",
  component: InvoiceTaxStatusBadge,
};

export default meta;

export const AllStatuses: StoryObj<typeof InvoiceTaxStatusBadge> = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {[
        [1, 100],
        [2, 100],
        [3, 100],
        [3, -100],
        [3, 0],
        [4, 100],
        [5, 100],
        [6, 100],
      ].map(([taxInvoiceStatus, total]) => (
        <InvoiceTaxStatusBadge
          key={`${taxInvoiceStatus}-${total}`}
          invoice={{ taxInvoiceStatus, total, taxTab: "new" }}
        />
      ))}
    </div>
  ),
};
