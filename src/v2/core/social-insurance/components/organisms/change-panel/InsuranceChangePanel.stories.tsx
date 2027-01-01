import type { Meta, StoryObj } from "@storybook/react";
import { PERIOD } from "../../../test/insurance.data";
import { InsuranceStoryData } from "../../../test/insurance.story";
import { InsuranceChangePanel } from "./InsuranceChangePanel";

const meta: Meta<typeof InsuranceChangePanel> = {
  title: "V2/Core/SocialInsurance/InsuranceChangePanel",
  component: InsuranceChangePanel,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof InsuranceChangePanel>;

export const Default: Story = { args: { period: PERIOD, branchId: "dt" } };
