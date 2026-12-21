import type { Meta, StoryObj } from "@storybook/react";
import {
  InvoiceRelationLine,
  InvoiceUnknownOriginal,
} from "./InvoiceRelationLine";

const meta: Meta<typeof InvoiceRelationLine> = {
  title: "Core/Invoices/InvoiceRelationLine",
  component: InvoiceRelationLine,
  args: {
    onOpen: () => undefined,
    relation: {
      role: "ADJUSTED_BY",
      id: "2",
      invoiceNo: "1830",
      totalAmount: -946980,
    },
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceRelationLine>;

export const AdjustedBy: Story = {};
export const NotInSystem: Story = {
  args: { relation: { role: "REPLACES", invoiceNo: "1739" } },
};
export const UnknownOriginal: Story = {
  render: () => <InvoiceUnknownOriginal />,
};
