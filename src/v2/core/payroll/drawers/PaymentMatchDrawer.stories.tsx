import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD, samplePayments } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PaymentMatchDrawer } from "./PaymentMatchDrawer";

const meta: Meta<typeof PaymentMatchDrawer> = {
  title: "V2/Core/Payroll/PaymentMatchDrawer",
  component: PaymentMatchDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentMatchDrawer>;

export const Default: Story = {
  args: {
    sheet: { period: PERIOD, branchId: "dt" },
    voucher: samplePayments().vouchers[0],
    lines: samplePayments().lines,
    onClose: () => undefined,
  },
};
