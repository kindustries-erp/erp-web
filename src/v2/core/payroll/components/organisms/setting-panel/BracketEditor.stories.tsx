import type { Meta, StoryObj } from "@storybook/react";
import { sampleSetting } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { BracketEditor } from "./BracketEditor";

const meta: Meta<typeof BracketEditor> = {
  title: "V2/Core/Payroll/BracketEditor",
  component: BracketEditor,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof BracketEditor>;

export const Default: Story = {
  args: { rows: sampleSetting().rules.brackets, onChange: () => undefined },
};
