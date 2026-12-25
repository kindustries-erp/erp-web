import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceCopyCell } from "./InvoiceCopyCell";

const meta: Meta<typeof InvoiceCopyCell> = {
  title: "Core/Invoices/InvoiceCopyCell",
  component: InvoiceCopyCell,
  args: { value: "Công ty TNHH An Phát", copyLabel: "Copy tên đối tác" },
};

export default meta;
type Story = StoryObj<typeof InvoiceCopyCell>;

export const Default: Story = {};

export const LongName: Story = {
  args: {
    value: "Công ty Cổ phần Thương mại Dịch vụ Sản xuất Phụ tùng Ô tô Miền Nam",
  },
  decorators: [
    (StoryFn) => (
      <div className="w-72">
        <StoryFn />
      </div>
    ),
  ],
};

export const TaxCode: Story = {
  args: { value: "0312345678-001", copyLabel: "Copy MST", mono: true },
};

export const Empty: Story = { args: { value: null } };
