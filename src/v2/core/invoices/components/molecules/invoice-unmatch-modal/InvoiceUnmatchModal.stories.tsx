import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceUnmatchModal } from "./InvoiceUnmatchModal";

const meta: Meta<typeof InvoiceUnmatchModal> = {
  title: "Core/Invoices/InvoiceUnmatchModal",
  component: InvoiceUnmatchModal,
  args: {
    invoiceNo: "1840",
    onCancel: () => undefined,
    onConfirm: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceUnmatchModal>;

export const Default: Story = {};
export const Busy: Story = { args: { busy: true } };
