import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD, sampleSetting } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PayrollSettingDrawer } from "./PayrollSettingDrawer";

const meta: Meta<typeof PayrollSettingDrawer> = {
  title: "V2/Core/Payroll/PayrollSettingDrawer",
  component: PayrollSettingDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSettingDrawer>;

export const Default: Story = {
  args: {
    row: sampleSetting(),
    isNew: false,
    period: PERIOD,
    canUpdate: true,
    onClose: () => undefined,
  },
};
