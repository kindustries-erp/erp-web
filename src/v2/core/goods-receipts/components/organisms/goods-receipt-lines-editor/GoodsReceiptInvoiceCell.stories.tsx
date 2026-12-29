import type { Meta, StoryObj } from "@storybook/react";
import { GoodsReceiptInvoiceCell } from "./GoodsReceiptInvoiceCell";

const line = {
  itemCode: "LOC-DAU",
  itemName: "Lọc dầu",
  unit: "Cái",
  qtyReceived: "1",
  unitCost: "80000",
  amount: "80000",
  notes: "",
};

const meta: Meta<typeof GoodsReceiptInvoiceCell> = {
  title: "V2/Core/GoodsReceipts/GoodsReceiptInvoiceCell",
  component: GoodsReceiptInvoiceCell,
  args: {
    line,
  },
};
export default meta;

type Story = StoryObj<typeof GoodsReceiptInvoiceCell>;

export const ChoHoaDon: Story = {};
export const DaCoHoaDon: Story = {
  args: { line: { ...line, invoiceStatus: "INVOICED" } },
};
export const KhongHoaDon: Story = {
  args: { line: { ...line, hasInvoice: false } },
};
