import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSummaryPanel } from "./PayrollSummaryPanel";

const meta: Meta<typeof PayrollSummaryPanel> = {
  title: "V2/Core/Payroll/PayrollSummaryPanel",
  component: PayrollSummaryPanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSummaryPanel>;

export const Default: Story = {
  args: { period: PERIOD },
};
