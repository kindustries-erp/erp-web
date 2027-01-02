import type { Meta, StoryObj } from "@storybook/react";
import { BRANCHES, PERIOD, sampleProfiles } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { toProfileForm } from "../../../domain/payroll.rules";
import { ProfileTermsFields } from "./ProfileTermsFields";

const meta: Meta<typeof ProfileTermsFields> = {
  title: "V2/Core/Payroll/ProfileTermsFields",
  component: ProfileTermsFields,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ProfileTermsFields>;

export const Default: Story = {
  args: {
    form: toProfileForm(sampleProfiles()[0], "dt", PERIOD),
    branches: BRANCHES,
    errors: [],
    onChange: () => undefined,
  },
};
