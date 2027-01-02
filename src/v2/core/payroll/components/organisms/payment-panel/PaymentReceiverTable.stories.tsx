import type { Meta, StoryObj } from "@storybook/react";
import { samplePayments } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PaymentReceiverTable } from "./PaymentReceiverTable";

const meta: Meta<typeof PaymentReceiverTable> = {
  title: "V2/Core/Payroll/PaymentReceiverTable",
  component: PaymentReceiverTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentReceiverTable>;

export const Default: Story = {
  args: {
    lines: samplePayments().lines,
    left: 24_260_241,
    value: { l1: 15_260_241 },
    onChange: () => undefined,
  },
};
