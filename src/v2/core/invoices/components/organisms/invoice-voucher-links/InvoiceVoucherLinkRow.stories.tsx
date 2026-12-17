import type { Meta, StoryObj } from "@storybook/react";

import { InvoiceVoucherLinkRow } from "./InvoiceVoucherLinkRow";

const meta: Meta<typeof InvoiceVoucherLinkRow> = {
  title: "V2/Core/Invoices/InvoiceVoucherLinkRow",
  component: InvoiceVoucherLinkRow,
  args: {
    item: {
      voucherId: "v1",
      code: "BNK-1",
      transDate: "2026-01-04",
      description: "Thu tiền hàng",
      partnerName: "Công ty A",
      amount: 1500000,
    },
  },
};
export default meta;

type Story = StoryObj<typeof InvoiceVoucherLinkRow>;

export const Default: Story = {};
export const NoDetail: Story = {
  args: {
    item: {
      voucherId: "v2",
      code: "BNK-2",
      transDate: "",
      description: "",
      partnerName: null,
      amount: 0,
    },
  },
};
