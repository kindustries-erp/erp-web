import type { Meta, StoryObj } from "@storybook/react";
import { ReceiptInvoiceGroupRow } from "./ReceiptInvoiceGroupRow";

const meta: Meta<typeof ReceiptInvoiceGroupRow> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceGroupRow",
  component: ReceiptInvoiceGroupRow,
  args: {
    group: {
      invoiceId: "i1",
      invoiceNo: "0001",
      invoiceDate: "2026-12-25",
      sellerName: "Công ty phụ tùng A",
      items: [{ lineId: "l1", name: "Lọc dầu", qty: 10, unit: "Cái" }],
      amount: 500000,
      auto: true,
    },
    lineCount: 2,
    onRemove: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceGroupRow>;
export const Default: Story = {};
export const ReadOnly: Story = { args: { onRemove: undefined } };
