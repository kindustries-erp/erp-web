import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES, PERIOD } from "../test/payroll.data";
import { PayrollStoryData } from "../test/payroll.story";
import { PayrollImportDrawer } from "./PayrollImportDrawer";

const meta: Meta<typeof PayrollImportDrawer> = {
  title: "V2/Core/Payroll/PayrollImportDrawer",
  component: PayrollImportDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollImportDrawer>;

export const Default: Story = {
  args: {
    kind: "items",
    period: PERIOD,
    branch: BRANCHES[1],
    onClose: () => undefined,
  },
};
