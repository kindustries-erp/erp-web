import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/insurance.data";
import { InsuranceStoryData } from "../../../test/insurance.story";
import { InsuranceSheetPanel } from "./InsuranceSheetPanel";

const meta: Meta<typeof InsuranceSheetPanel> = {
  title: "V2/Core/SocialInsurance/InsuranceSheetPanel",
  component: InsuranceSheetPanel,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof InsuranceSheetPanel>;

export const Default: Story = {
  args: { period: PERIOD, branchId: "dt", canUpdate: true },
};
