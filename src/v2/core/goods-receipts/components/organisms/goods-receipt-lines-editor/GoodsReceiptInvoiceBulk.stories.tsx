import type { Meta, StoryObj } from "@storybook/react";
import { GoodsReceiptInvoiceBulk } from "./GoodsReceiptInvoiceBulk";

const line = {
  itemCode: "LOC-DAU",
  itemName: "Lọc dầu",
  unit: "Cái",
  qtyReceived: "1",
  unitCost: "80000",
  amount: "80000",
  notes: "",
};

const meta: Meta<typeof GoodsReceiptInvoiceBulk> = {
  title: "V2/Core/GoodsReceipts/GoodsReceiptInvoiceBulk",
  component: GoodsReceiptInvoiceBulk,
  args: {
    lines: [line, { ...line, hasInvoice: false }],
    t: (key: string, fallback?: string) => fallback ?? key,
    onChangeLines: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof GoodsReceiptInvoiceBulk>;

export const LanLon: Story = {};
export const TatCaCoHoaDon: Story = { args: { lines: [line, line] } };
export const TiengAnh: Story = {
  args: {
    t: (key: string) =>
      key.endsWith("allInvoiceYes")
        ? "All with invoice"
        : "All without invoice",
  },
};
