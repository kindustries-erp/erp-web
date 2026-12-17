import type { Meta, StoryObj } from "@storybook/react";
import { V2UserSettingsDrawer } from "./V2UserSettingsDrawer";

const meta: Meta<typeof V2UserSettingsDrawer> = {
  title: "Modules/Auth/V2UserSettingsDrawer",
  component: V2UserSettingsDrawer,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof V2UserSettingsDrawer>;

export const Default: Story = {
  args: {
    open: true,
    onClose: () => undefined,
  },
};
