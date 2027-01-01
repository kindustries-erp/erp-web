import type { Meta, StoryObj } from "@storybook/react";
import { sampleSetting } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { SettingView } from "./SettingView";

const meta: Meta<typeof SettingView> = {
  title: "V2/Core/Payroll/SettingView",
  component: SettingView,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof SettingView>;

export const Default: Story = {
  args: { rules: sampleSetting().rules },
};
