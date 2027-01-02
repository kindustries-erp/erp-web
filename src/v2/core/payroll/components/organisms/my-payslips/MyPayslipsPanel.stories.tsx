import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../../../test/payroll.story";
import { MyPayslipsPanel } from "./MyPayslipsPanel";

const meta: Meta<typeof MyPayslipsPanel> = {
  title: "V2/Core/Payroll/MyPayslipsPanel",
  component: MyPayslipsPanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof MyPayslipsPanel>;

export const Default: Story = {};
