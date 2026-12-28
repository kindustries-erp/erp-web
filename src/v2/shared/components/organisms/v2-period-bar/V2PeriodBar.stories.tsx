import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { V2PeriodBar } from "./V2PeriodBar";
import type { V2PeriodBarProps } from "./V2PeriodBar.type";

const Demo = (args: V2PeriodBarProps) => {
  const [value, setValue] = React.useState(args.value);
  return <V2PeriodBar {...args} value={value} onValueChange={setValue} />;
};

const meta: Meta<typeof V2PeriodBar> = {
  title: "Components/Organisms/V2PeriodBar",
  component: V2PeriodBar,
  tags: ["autodocs"],
  args: { value: "2026-12", now: new Date(2026, 11, 26) },
  render: (args) => <Demo {...args} />,
};

export default meta;
type Story = StoryObj<typeof V2PeriodBar>;

export const Month: Story = {};
export const QuarterWithNote: Story = {
  args: { value: "2026-Q4", note: "Đơn vị: triệu ₫" },
};
