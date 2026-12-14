import type { Meta, StoryObj } from "@storybook/react";
import { V2OverviewCard } from "./V2OverviewCard";

const meta: Meta<typeof V2OverviewCard> = {
  title: "Components/Molecules/V2OverviewCard",
  component: V2OverviewCard,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-md p-6">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2OverviewCard>;

export const Default: Story = {
  args: {
    children: "Nội dung thẻ tổng quan",
  },
};

export const SmallPadding: Story = {
  args: {
    padding: "sm",
    children: "Thẻ với khoảng đệm nhỏ",
  },
};
