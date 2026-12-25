import type { Meta, StoryObj } from "@storybook/react";
import { ReceiptInvoiceStatusBadge } from "./ReceiptInvoiceStatusBadge";

const meta: Meta<typeof ReceiptInvoiceStatusBadge> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceStatusBadge",
  component: ReceiptInvoiceStatusBadge,
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceStatusBadge>;
export const Pending: Story = { args: { status: "PENDING" } };
export const Invoiced: Story = { args: { status: "INVOICED" } };
export const NoInvoice: Story = { args: { status: "NO_INVOICE" } };
