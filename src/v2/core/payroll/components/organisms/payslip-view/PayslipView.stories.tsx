import type { Meta, StoryObj } from "@storybook/react";
import { sampleLine } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayslipView } from "./PayslipView";

const meta: Meta<typeof PayslipView> = {
  title: "V2/Core/Payroll/PayslipView",
  component: PayslipView,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayslipView>;

export const Default: Story = { args: { line: sampleLine() } };
