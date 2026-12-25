import type { Meta, StoryObj } from "@storybook/react";

import { WorkflowHeaderTitle } from "./WorkflowHeaderTitle";

const meta: Meta<typeof WorkflowHeaderTitle> = {
  title: "Core/Workflow/WorkflowHeaderTitle",
  component: WorkflowHeaderTitle,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="inline-flex rounded-md border border-border bg-card px-3 py-2 text-xs font-bold uppercase text-foreground">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof WorkflowHeaderTitle>;

/** Không có hành động: chỉ là chữ. */
export const PlainVi: Story = { args: { title: "Kế toán" } };

export const LinkVi: Story = {
  args: {
    title: "Kế toán",
    action: { href: "#", label: "Xem quy trình Kế toán" },
  },
};

export const LinkEn: Story = {
  args: {
    title: "Accounting",
    action: { href: "#", label: "View the Accounting workflow" },
  },
};
