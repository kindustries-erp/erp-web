import type { Meta, StoryObj } from "@storybook/react";

import { InvoiceVoucherLinks } from "./InvoiceVoucherLinks";

const item = {
  voucherId: "v1",
  code: "BNK-1",
  transDate: "2026-01-04",
  description: "Thu tiền hàng",
  partnerName: "Công ty A",
  amount: 1500000,
  canUnlink: true,
};

const meta: Meta<typeof InvoiceVoucherLinks> = {
  title: "V2/Core/Invoices/InvoiceVoucherLinks",
  component: InvoiceVoucherLinks,
  args: {
    linked: [item],
    suggestions: [{ ...item, voucherId: "v2", code: "BNK-2" }],
    canLink: true,
    search: "",
    onSearchChange: () => {},
    onLink: () => {},
    onUnlink: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof InvoiceVoucherLinks>;

export const Linked: Story = {};
export const ReadOnly: Story = {
  args: { canLink: false, linked: [{ ...item, canUnlink: false }] },
};
export const Empty: Story = { args: { linked: [], suggestions: [] } };
