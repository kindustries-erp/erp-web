import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD, sampleRow } from "../test/insurance.data";
import { InsuranceStoryData } from "../test/insurance.story";
import { InsurancePersonDrawer } from "./InsurancePersonDrawer";

const meta: Meta<typeof InsurancePersonDrawer> = {
  title: "V2/Core/SocialInsurance/InsurancePersonDrawer",
  component: InsurancePersonDrawer,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof InsurancePersonDrawer>;

export const Default: Story = {
  args: {
    sheet: { period: PERIOD, branchId: "dt" },
    row: sampleRow(),
    hasC12: true,
    canUpdate: true,
    onClose: () => undefined,
  },
};
