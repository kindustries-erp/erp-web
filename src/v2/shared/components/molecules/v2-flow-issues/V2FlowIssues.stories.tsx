import type { Meta, StoryObj } from "@storybook/react";
import { V2FlowIssues } from "./V2FlowIssues";

const meta: Meta<typeof V2FlowIssues> = {
  title: "Components/Molecules/V2FlowIssues",
  component: V2FlowIssues,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof V2FlowIssues>;

const error = {
  code: "OVER_TARGET",
  severity: "error" as const,
  message: "Vượt số còn phải cấn 500.000 đ",
  ref: { type: "INVOICE", id: "i1", code: "HD-00012" },
  rowNumber: null,
};
const warning = {
  code: "OTHER_PARTNER",
  severity: "warning" as const,
  message: "Hóa đơn thuộc đối tượng khác",
  ref: null,
  rowNumber: 4,
};

export const ErrorsAndWarnings: Story = { args: { issues: [warning, error] } };
export const WarningOnly: Story = { args: { issues: [warning] } };
export const LongList: Story = {
  args: {
    issues: Array.from({ length: 30 }, (_, i) => ({
      ...error,
      rowNumber: i + 1,
    })),
  },
};
