import type { Meta, StoryObj } from "@storybook/react";
import { V2Kbd } from "./V2Kbd";

const meta: Meta<typeof V2Kbd> = {
  title: "Components/Atoms/V2Kbd",
  component: V2Kbd,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2Kbd>;

export const SingleKey: Story = { args: { keys: ["T"] } };
export const WindowsCombo: Story = { args: { keys: ["Alt", "Shift", "T"] } };
export const MacCombo: Story = { args: { keys: ["⌥", "⇧", "T"] } };
