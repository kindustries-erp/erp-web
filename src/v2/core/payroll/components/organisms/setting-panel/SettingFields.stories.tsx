import type { Meta, StoryObj } from "@storybook/react";
import { sampleSetting } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { SettingFields } from "./SettingFields";

const meta: Meta<typeof SettingFields> = {
  title: "V2/Core/Payroll/SettingFields",
  component: SettingFields,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof SettingFields>;

export const Default: Story = {
  args: { rules: sampleSetting().rules, onChange: () => undefined },
};
