import type { Meta, StoryObj } from "@storybook/react";
import { V2SubtotalValue } from "./V2SubtotalValue";

const meta: Meta<typeof V2SubtotalValue> = {
  title: "Components/Molecules/V2SubtotalValue",
  component: V2SubtotalValue,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2SubtotalValue>;

export const Single: Story = { args: { value: "89.050.000 đ" } };

export const Pending: Story = {
  args: {
    value: "89.050.000 đ",
    secondary: { text: "Còn 49.400.000 đ", pending: true },
  },
};

export const NothingLeft: Story = {
  args: {
    value: "89.050.000 đ",
    secondary: { text: "Còn 0 đ", pending: false },
  },
};
