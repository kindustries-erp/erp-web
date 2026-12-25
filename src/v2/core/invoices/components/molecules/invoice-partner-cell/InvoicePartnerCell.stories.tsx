import type { Meta, StoryObj } from "@storybook/react";
import { InvoicePartnerCell } from "./InvoicePartnerCell";

const meta: Meta<typeof InvoicePartnerCell> = {
  title: "Core/Invoices/InvoicePartnerCell",
  component: InvoicePartnerCell,
  args: { name: "Công ty TNHH An Phát", taxCode: "0312345678" },
};

export default meta;
type Story = StoryObj<typeof InvoicePartnerCell>;

export const Default: Story = {};

export const LongName: Story = {
  args: {
    name: "Công ty Cổ phần Thương mại Dịch vụ Sản xuất Phụ tùng Ô tô Miền Nam",
    taxCode: "0312345678-001",
  },
  decorators: [
    (StoryFn) => (
      <div className="w-72">
        <StoryFn />
      </div>
    ),
  ],
};

export const NoTaxCode: Story = {
  args: { name: "Khách lẻ", taxCode: null },
};
