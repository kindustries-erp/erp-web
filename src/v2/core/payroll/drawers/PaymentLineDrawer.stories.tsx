import type { Meta, StoryObj } from "@storybook/react";
import { samplePayments } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PaymentLineDrawer } from "./PaymentLineDrawer";

const meta: Meta<typeof PaymentLineDrawer> = {
  title: "V2/Core/Payroll/PaymentLineDrawer",
  component: PaymentLineDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentLineDrawer>;

export const Default: Story = {
  args: {
    line: samplePayments().lines[1],
    canUpdate: true,
    onClose: () => undefined,
  },
};
