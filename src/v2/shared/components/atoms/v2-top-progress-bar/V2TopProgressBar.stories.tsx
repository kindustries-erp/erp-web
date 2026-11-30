import type { Meta, StoryObj } from "@storybook/react";
import { V2TopProgressBar } from "./V2TopProgressBar";
import { V2TopProgressBarTone } from "./V2TopProgressBar.type";

const meta: Meta<typeof V2TopProgressBar> = {
  title: "Components/Atoms/V2TopProgressBar",
  component: V2TopProgressBar,
  tags: ["autodocs"],
  args: {
    visible: true,
    tone: V2TopProgressBarTone.PRIMARY,
  },
};

export default meta;
type Story = StoryObj<typeof V2TopProgressBar>;

export const Primary: Story = {};

export const Contrast: Story = {
  args: {
    tone: V2TopProgressBarTone.CONTRAST,
  },
};

export const Hidden: Story = {
  args: {
    visible: false,
  },
};
