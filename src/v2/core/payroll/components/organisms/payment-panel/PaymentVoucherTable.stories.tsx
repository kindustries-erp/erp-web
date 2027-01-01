import type { Meta, StoryObj } from "@storybook/react";
import { samplePayments } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PaymentVoucherTable } from "./PaymentVoucherTable";

const meta: Meta<typeof PaymentVoucherTable> = {
  title: "V2/Core/Payroll/PaymentVoucherTable",
  component: PaymentVoucherTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentVoucherTable>;

export const Default: Story = {
  args: {
    vouchers: samplePayments().vouchers,
    loading: false,
    canUpdate: true,
    onMatch: () => undefined,
  },
};
