import type { Meta, StoryObj } from "@storybook/react";

import { WorkflowCardAction } from "./WorkflowCardAction";

const meta: Meta<typeof WorkflowCardAction> = {
  title: "Core/Workflow/WorkflowCardAction",
  component: WorkflowCardAction,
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
type Story = StoryObj<typeof WorkflowCardAction>;

export const Link: Story = {
  args: { title: "Đơn bán hàng", action: { href: "#" } },
};

export const Locked: Story = {
  args: {
    title: "Hóa đơn",
    action: { locked: true, lockedReason: "Bạn chưa có quyền xem trang này" },
  },
};
