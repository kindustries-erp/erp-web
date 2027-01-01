import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSettingPanel } from "./PayrollSettingPanel";

const meta: Meta<typeof PayrollSettingPanel> = {
  title: "V2/Core/Payroll/PayrollSettingPanel",
  component: PayrollSettingPanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSettingPanel>;

export const Default: Story = {
  args: { period: PERIOD, canUpdate: true, canApprove: true },
};
