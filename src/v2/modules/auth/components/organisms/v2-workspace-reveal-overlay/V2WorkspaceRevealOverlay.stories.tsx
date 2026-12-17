import type { Meta, StoryObj } from "@storybook/react";
import { V2WorkspaceRevealOverlay } from "./V2WorkspaceRevealOverlay";

const meta: Meta<typeof V2WorkspaceRevealOverlay> = {
  title: "V2/Modules/Auth/V2WorkspaceRevealOverlay",
  component: V2WorkspaceRevealOverlay,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof V2WorkspaceRevealOverlay>;

/** Default / Mặc định: Depth Unlock + Blueprint Scanline */
export const Default: Story = {
  args: {
    onComplete: () => {},
  },
};
