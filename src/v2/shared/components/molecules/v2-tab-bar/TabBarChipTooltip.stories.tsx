import type { Meta, StoryObj } from "@storybook/react";
import { ArrowDownCircle, Clock } from "lucide-react";
import { TabBarChipTooltip } from "./TabBarChipTooltip";

const meta: Meta<typeof TabBarChipTooltip> = {
  title: "Components/Molecules/V2TabBar/ChipTooltip",
  component: TabBarChipTooltip,
  decorators: [
    (Story) => (
      <div className="rounded-md bg-slate-900 px-3 py-2 text-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof TabBarChipTooltip>;

export const Default: Story = {
  args: {
    title: "Phải thu",
    rows: [
      {
        label: "Đã thu",
        value: "12.000.000",
        icon: ArrowDownCircle,
        tone: "success",
        share: 60,
      },
      { label: "Tuổi nợ" },
      { label: "Quá hạn 31–60 ngày", value: "8.000.000", icon: Clock },
      {
        label: "Cơ cấu",
        value: "100%",
        segments: [
          { share: 70, tone: "warning" },
          { share: 30, tone: "danger" },
        ],
      },
    ],
  },
};
