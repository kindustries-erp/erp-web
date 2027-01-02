import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES, sampleProfiles } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { ProfileView } from "./ProfileView";

const meta: Meta<typeof ProfileView> = {
  title: "V2/Core/Payroll/ProfileView",
  component: ProfileView,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ProfileView>;

export const Default: Story = {
  args: { profile: sampleProfiles()[0].profile, branches: BRANCHES },
};
