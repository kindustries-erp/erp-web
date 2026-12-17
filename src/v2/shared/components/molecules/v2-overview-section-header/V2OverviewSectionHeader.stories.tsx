import type { Meta, StoryObj } from "@storybook/react";
import { V2OverviewSectionHeader } from "./V2OverviewSectionHeader";

const meta: Meta<typeof V2OverviewSectionHeader> = {
  title: "Components/Molecules/V2OverviewSectionHeader",
  component: V2OverviewSectionHeader,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-3xl p-6">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2OverviewSectionHeader>;

export const Default: Story = {
  args: {
    title: "Doanh thu",
  },
};

export const WithDescriptionAndAction: Story = {
  args: {
    title: "Công nợ",
    description: "Số liệu trong kỳ đang chọn",
    rightSlot: <span className="text-xs">Xem chi tiết</span>,
  },
};
