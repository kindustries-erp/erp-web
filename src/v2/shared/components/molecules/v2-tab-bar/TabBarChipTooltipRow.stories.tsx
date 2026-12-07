import type { Meta, StoryObj } from "@storybook/react";
import { Clock } from "lucide-react";
import { TabBarChipTooltipRow } from "./TabBarChipTooltipRow";

const meta: Meta<typeof TabBarChipTooltipRow> = {
  title: "Components/Molecules/V2TabBar/ChipTooltipRow",
  component: TabBarChipTooltipRow,
  decorators: [
    (Story) => (
      <div className="min-w-[260px] rounded-md bg-slate-900 px-3 py-2 text-white">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof TabBarChipTooltipRow>;

export const WithBar: Story = {
  args: {
    row: {
      label: "Quá hạn 31–60 ngày",
      value: "8.000.000",
      icon: Clock,
      tone: "orange",
      share: 40,
    },
  },
};

export const Heading: Story = { args: { row: { label: "Tuổi nợ" } } };
