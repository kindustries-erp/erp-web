import type { Meta, StoryObj } from "@storybook/react";
import { samplePayments } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PaymentLineTable } from "./PaymentLineTable";

const meta: Meta<typeof PaymentLineTable> = {
  title: "V2/Core/Payroll/PaymentLineTable",
  component: PaymentLineTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PaymentLineTable>;

export const Default: Story = {
  args: {
    lines: samplePayments().lines,
    loading: false,
    onOpen: () => undefined,
  },
};
