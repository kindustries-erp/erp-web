import type { Meta, StoryObj } from "@storybook/react";

import { WorkflowCardControls } from "./WorkflowCardControls";

const meta: Meta<typeof WorkflowCardControls> = {
  title: "Core/Workflow/WorkflowCardControls",
  component: WorkflowCardControls,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="relative h-20 w-56 rounded-md border border-border bg-card">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof WorkflowCardControls>;

export const Open: Story = {
  args: {
    title: "Đơn bán hàng",
    action: { href: "#", openLabel: "Mở Đơn bán hàng" },
  },
};

export const Locked: Story = {
  args: {
    title: "Hóa đơn",
    action: { locked: true, lockedReason: "Bạn chưa có quyền xem trang này" },
  },
};
