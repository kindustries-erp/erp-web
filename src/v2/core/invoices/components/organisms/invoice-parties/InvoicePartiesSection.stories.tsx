import type { Meta, StoryObj } from "@storybook/react";
import type { InvoiceRow } from "../../../domain/invoice.types";
import { InvoicePartiesSection } from "./InvoicePartiesSection";

const invoice = {
  id: "inv-1",
  direction: "IN",
  partner: "Công ty TNHH An Phát",
  taxCode: "0101010101",
  sellerName: "Công ty TNHH An Phát",
  sellerTaxCode: "0101010101",
  sellerAddress: "12 Phố Mẫu, Hà Nội",
  buyerName: "Công ty Ví Dụ - Chi nhánh 1",
  buyerTaxCode: "0303030303-001",
  buyerAddress: "34 Đường Thử, TP. Hồ Chí Minh",
} as InvoiceRow;

const meta: Meta<typeof InvoicePartiesSection> = {
  title: "Core/Invoices/InvoicePartiesSection",
  component: InvoicePartiesSection,
  args: { invoice },
};
export default meta;
type Story = StoryObj<typeof InvoicePartiesSection>;

export const Purchase: Story = {};

export const SaleToPerson: Story = {
  args: {
    invoice: {
      ...invoice,
      direction: "OUT",
      buyerName: null,
      buyerTaxCode: null,
      taxCode: "",
      buyerPersonalName: "Nguyễn Văn B",
      buyerCccd: "001099000000",
    },
  },
};
