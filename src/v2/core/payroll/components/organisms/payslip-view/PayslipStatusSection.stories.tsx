import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD, sampleSlip } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayslipStatusSection } from "./PayslipStatusSection";

const meta: Meta<typeof PayslipStatusSection> = {
  title: "V2/Core/Payroll/PayslipStatusSection",
  component: PayslipStatusSection,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayslipStatusSection>;

export const Default: Story = {
  args: {
    period: PERIOD,
    branchId: "dt",
    employeeId: "nv1",
    slip: sampleSlip({ status: "DISPUTED", reason: "Thiếu 2 giờ tăng ca" }),
    canUpdate: true,
  },
};
