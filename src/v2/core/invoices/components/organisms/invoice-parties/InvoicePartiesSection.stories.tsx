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

/** Tên, địa chỉ dài: cắt một hàng, rê chuột xem đủ. */
export const LongValues: Story = {
  args: {
    invoice: {
      ...invoice,
      sellerName:
        "Công ty Cổ phần Thương mại Dịch vụ và Kỹ thuật Ô tô An Phát - Chi nhánh Khu vực Miền Nam",
      sellerAddress:
        "Lầu 20A, Tòa nhà Ví Dụ, 72 Đường Mẫu, Phường Thử Nghiệm, Thành phố Hồ Chí Minh, Việt Nam",
      sellerBank: "0123456789 - Ngân hàng Ví Dụ, Chi nhánh Thử Nghiệm",
    },
  },
};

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
