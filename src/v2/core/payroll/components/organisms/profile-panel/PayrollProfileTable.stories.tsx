import type { Meta, StoryObj } from "@storybook/react";
import { sampleProfiles } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollProfileTable } from "./PayrollProfileTable";

const meta: Meta<typeof PayrollProfileTable> = {
  title: "V2/Core/Payroll/PayrollProfileTable",
  component: PayrollProfileTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollProfileTable>;

export const Default: Story = {
  args: {
    rows: sampleProfiles(),
    loading: false,
    branchName: (id) => id.toUpperCase(),
    onOpen: () => undefined,
  },
};
