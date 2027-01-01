import type { Meta, StoryObj } from "@storybook/react";
import { InvoicePartyLine } from "./InvoicePartyLine";

const meta: Meta<typeof InvoicePartyLine> = {
  title: "Core/Invoices/InvoicePartyLine",
  component: InvoicePartyLine,
  args: { label: "MST", value: "0100000001" },
};
export default meta;
type Story = StoryObj<typeof InvoicePartyLine>;

export const Default: Story = {};
export const Copyable: Story = { args: { copyable: true } };
/** Chữ dài bị cắt bằng dấu ba chấm, rê chuột để xem đủ. */
export const Truncated: Story = {
  args: {
    label: "Địa chỉ",
    value:
      "Số 123 đường Mẫu Rất Dài, phường Thử Nghiệm, quận Ví Dụ, thành phố Mẫu",
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
};
