import type { Meta, StoryObj } from "@storybook/react";
import { V2Slider } from "./V2Slider";

const meta: Meta<typeof V2Slider> = {
  title: "Components/Atoms/V2Slider",
  component: V2Slider,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2Slider>;

export const Default: Story = {
  args: {
    defaultValue: 2,
    min: 0,
    max: 6,
    step: 1,
    "aria-label": "Font size slider",
    marks: [
      { value: 0, label: "11px" },
      { value: 1, label: "12px" },
      { value: 2, label: "13px" },
      { value: 3, label: "14px" },
      { value: 4, label: "15px" },
      { value: 5, label: "16px" },
      { value: 6, label: "17px" },
    ],
  },
};

export const Disabled: Story = {
  args: {
    ...Default.args,
    disabled: true,
  },
};
