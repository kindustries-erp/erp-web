import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD, sampleLine } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PayslipDrawer } from "./PayslipDrawer";

const meta: Meta<typeof PayslipDrawer> = {
  title: "V2/Core/Payroll/PayslipDrawer",
  component: PayslipDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayslipDrawer>;

export const Default: Story = {
  args: {
    period: PERIOD,
    branchId: "dt",
    line: sampleLine(),
    editable: true,
    onClose: () => undefined,
  },
};
