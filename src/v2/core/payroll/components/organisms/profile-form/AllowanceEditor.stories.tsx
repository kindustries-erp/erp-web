import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../../../test/payroll.story";
import { AllowanceEditor } from "./AllowanceEditor";

const meta: Meta<typeof AllowanceEditor> = {
  title: "V2/Core/Payroll/AllowanceEditor",
  component: AllowanceEditor,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AllowanceEditor>;

export const Default: Story = {
  args: {
    rows: [
      { name: "Tiền ăn", amount: 700000, taxable: false, byWorkDays: true },
    ],
    onChange: () => undefined,
  },
};
