import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceLinesExportButton } from "./InvoiceLinesExportButton";

const meta: Meta<typeof InvoiceLinesExportButton> = {
  title: "Modules/InvoicesFinance/InvoiceLinesExportButton",
  component: InvoiceLinesExportButton,
  args: {
    hint: "Theo tìm kiếm và bộ lọc đang xem",
    excel: { busy: false, start: () => undefined },
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceLinesExportButton>;

export const Default: Story = {};
export const Running: Story = {
  args: {
    excel: {
      busy: true,
      progressLabel: "Đang tạo 60%",
      start: () => undefined,
    },
  },
};
