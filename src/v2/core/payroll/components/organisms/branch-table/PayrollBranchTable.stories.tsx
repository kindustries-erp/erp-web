import type { Meta, StoryObj } from "@storybook/react";
import { sampleOverview } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollBranchTable } from "./PayrollBranchTable";

const meta: Meta<typeof PayrollBranchTable> = {
  title: "V2/Core/Payroll/PayrollBranchTable",
  component: PayrollBranchTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollBranchTable>;

export const Default: Story = {
  args: {
    rows: sampleOverview().branches,
    loading: false,
    onOpen: () => undefined,
  },
};
