import type { Meta, StoryObj } from "@storybook/react";
import { sampleSummary } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSummaryTable } from "./PayrollSummaryTable";

const meta: Meta<typeof PayrollSummaryTable> = {
  title: "V2/Core/Payroll/PayrollSummaryTable",
  component: PayrollSummaryTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSummaryTable>;

export const Default: Story = {
  args: {
    rows: sampleSummary().rows,
    groupBy: "BRANCH",
    loading: false,
  },
};
