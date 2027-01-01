import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../test/insurance.data";
import { InsuranceStoryData } from "../test/insurance.story";
import { C12ImportDrawer } from "./C12ImportDrawer";

const meta: Meta<typeof C12ImportDrawer> = {
  title: "V2/Core/SocialInsurance/C12ImportDrawer",
  component: C12ImportDrawer,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof C12ImportDrawer>;

export const Default: Story = {
  args: {
    sheet: { period: PERIOD, branchId: "dt" },
    branchName: "Đào Trí",
    templateName: "c12-ĐT-2027-02",
    onClose: () => undefined,
  },
};
