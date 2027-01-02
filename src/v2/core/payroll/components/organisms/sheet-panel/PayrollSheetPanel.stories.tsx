import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSheetPanel } from "./PayrollSheetPanel";

const meta: Meta<typeof PayrollSheetPanel> = {
  title: "V2/Core/Payroll/PayrollSheetPanel",
  component: PayrollSheetPanel,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSheetPanel>;

export const Default: Story = {
  args: {
    period: PERIOD,
    branchId: "dt",
    canUpdate: true,
    canApprove: true,
    onOpenProfiles: () => undefined,
  },
};
