import type { Meta, StoryObj } from "@storybook/react";

import { WorkflowVersionBanner } from "./WorkflowVersionBanner";

const meta: Meta<typeof WorkflowVersionBanner> = {
  title: "Core/Workflow/WorkflowVersionBanner",
  component: WorkflowVersionBanner,
  tags: ["autodocs"],
  args: {
    message:
      "Đang xem bản cũ: Bản 19/10/2026. Quy tắc trong bản này có thể đã thay đổi.",
    actionLabel: "Về bản hiện hành",
    onBackToCurrent: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof WorkflowVersionBanner>;

export const Default: Story = {};
