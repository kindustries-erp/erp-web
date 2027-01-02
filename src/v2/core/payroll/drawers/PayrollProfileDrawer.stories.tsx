import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES, PERIOD, sampleProfiles } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PayrollProfileDrawer } from "./PayrollProfileDrawer";

const meta: Meta<typeof PayrollProfileDrawer> = {
  title: "V2/Core/Payroll/PayrollProfileDrawer",
  component: PayrollProfileDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollProfileDrawer>;

export const Default: Story = {
  args: {
    row: sampleProfiles()[0],
    period: PERIOD,
    branchId: "dt",
    branches: BRANCHES,
    canUpdate: true,
    onClose: () => undefined,
  },
};
