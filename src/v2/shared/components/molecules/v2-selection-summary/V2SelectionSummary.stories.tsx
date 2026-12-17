import type { Meta, StoryObj } from "@storybook/react";
import { V2SelectionSummary } from "./V2SelectionSummary";

const meta: Meta<typeof V2SelectionSummary> = {
  title: "Components/Molecules/V2SelectionSummary",
  component: V2SelectionSummary,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2SelectionSummary>;

export const Default: Story = {
  args: {
    count: 2,
    primaryKey: "balanceAmount",
    metrics: [
      {
        key: "balanceAmount",
        label: "Còn nợ",
        variant: "amount",
        value: 309268644,
      },
      {
        key: "customerBalance",
        label: "Khách hàng",
        variant: "amount",
        value: 146132322,
      },
      { key: "pct", label: "Tỷ lệ", variant: "qty", unit: "%", value: 12 },
    ],
  },
};
