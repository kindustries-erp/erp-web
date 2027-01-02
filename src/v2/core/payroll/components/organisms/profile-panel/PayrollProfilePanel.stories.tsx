import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES, PERIOD } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollProfilePanel } from "./PayrollProfilePanel";

const meta: Meta<typeof PayrollProfilePanel> = {
  title: "V2/Core/Payroll/PayrollProfilePanel",
  component: PayrollProfilePanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollProfilePanel>;

export const Default: Story = {
  args: {
    period: PERIOD,
    branch: BRANCHES[1],
    branches: BRANCHES,
    canUpdate: true,
  },
};
