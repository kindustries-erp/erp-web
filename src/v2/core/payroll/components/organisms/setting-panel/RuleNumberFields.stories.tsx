import type { Meta, StoryObj } from "@storybook/react";
import { sampleSetting } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { RuleNumberFields } from "./RuleNumberFields";

const meta: Meta<
  typeof RuleNumberFields<"social" | "health" | "unemployment">
> = {
  title: "V2/Core/Payroll/RuleNumberFields",
  component: RuleNumberFields,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<
  typeof RuleNumberFields<"social" | "health" | "unemployment">
>;

export const Default: Story = {
  args: {
    keys: ["social", "health", "unemployment"],
    values: sampleSetting().rules.employee,
    decimals: 3,
    onChange: () => undefined,
  },
};
