import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../../../test/payroll.story";
import { ProfileHistory } from "./ProfileHistory";

const meta: Meta<typeof ProfileHistory> = {
  title: "V2/Core/Payroll/ProfileHistory",
  component: ProfileHistory,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ProfileHistory>;

export const Default: Story = {
  args: { employeeId: "nv1", canDelete: true, onDelete: () => undefined },
};
