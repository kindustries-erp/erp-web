import type { Meta, StoryObj } from "@storybook/react";
import { V2ChatChoices } from "./V2ChatChoices";

const meta: Meta<typeof V2ChatChoices> = {
  title: "V2/Molecules/V2ChatChoices",
  component: V2ChatChoices,
  args: {
    message: "Có 2 mục khớp. Chọn một mục:",
    choices: [
      { key: "1", label: "Mục một", description: "Mô tả", onSelect: () => {} },
      { key: "2", label: "Mục hai", onSelect: () => {} },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof V2ChatChoices>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
