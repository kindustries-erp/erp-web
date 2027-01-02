import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PaymentPanel } from "./PaymentPanel";

const meta: Meta<typeof PaymentPanel> = {
  title: "V2/Core/Payroll/PaymentPanel",
  component: PaymentPanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentPanel>;

export const Default: Story = {
  args: { period: PERIOD, branchId: "dt", canUpdate: true },
};
