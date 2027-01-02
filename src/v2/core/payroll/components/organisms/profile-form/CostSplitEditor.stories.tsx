import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { CostSplitEditor } from "./CostSplitEditor";

const meta: Meta<typeof CostSplitEditor> = {
  title: "V2/Core/Payroll/CostSplitEditor",
  component: CostSplitEditor,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof CostSplitEditor>;

export const Default: Story = {
  args: {
    branches: BRANCHES,
    rows: [
      { branchId: "dt", percent: 60 },
      { branchId: "pq", percent: 40 },
    ],
    onChange: () => undefined,
  },
};
