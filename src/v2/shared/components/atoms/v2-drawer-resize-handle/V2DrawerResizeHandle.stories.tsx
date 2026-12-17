import type { Meta, StoryObj } from "@storybook/react";
import { V2DrawerResizeHandle } from "./V2DrawerResizeHandle";

const meta: Meta<typeof V2DrawerResizeHandle> = {
  title: "Components/Atoms/V2DrawerResizeHandle",
  component: V2DrawerResizeHandle,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof V2DrawerResizeHandle>;

export const Default: Story = {
  render: () => (
    <div className="relative h-64 w-80 rounded-xl border border-border bg-surface p-4">
      <V2DrawerResizeHandle onPointerDown={() => {}} />
      <p className="pl-3 text-xs text-muted-fg">
        Rê chuột vào mép trái để thấy tay cầm kéo giãn chiều rộng.
      </p>
    </div>
  ),
};

export const ActiveResizing: Story = {
  render: () => (
    <div className="relative h-64 w-80 rounded-xl border border-border bg-surface p-4">
      <V2DrawerResizeHandle isResizing onPointerDown={() => {}} />
      <p className="pl-3 text-xs text-muted-fg">Trạng thái đang kéo.</p>
    </div>
  ),
};
