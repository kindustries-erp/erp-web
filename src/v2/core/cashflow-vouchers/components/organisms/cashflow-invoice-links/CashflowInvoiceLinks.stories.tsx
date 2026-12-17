import type { Meta, StoryObj } from "@storybook/react";

import { CashflowInvoiceLinks } from "./CashflowInvoiceLinks";

const meta: Meta<typeof CashflowInvoiceLinks> = {
  title: "V2/Core/CashflowVouchers/CashflowInvoiceLinks",
  component: CashflowInvoiceLinks,
  args: { canUpdate: true, onUnlink: () => {} },
};
export default meta;

type Story = StoryObj<typeof CashflowInvoiceLinks>;

export const Empty: Story = { args: { invoices: [] } };

export const LinkAndNetOff: Story = {
  args: {
    invoices: [
      {
        invoiceId: "i1",
        kind: "LINK",
        invoiceNo: "12",
        serialNo: "C26T",
        invoiceDate: "2026-11-01",
        partnerName: "Công ty A",
        totalAmount: 1500000,
        netOffAmount: null,
      },
      {
        invoiceId: "i2",
        kind: "NET_OFF",
        invoiceNo: "13",
        serialNo: "C26T",
        invoiceDate: "2026-11-02",
        partnerName: "Công ty B",
        totalAmount: 900000,
        netOffAmount: 900000,
      },
    ],
  },
};
