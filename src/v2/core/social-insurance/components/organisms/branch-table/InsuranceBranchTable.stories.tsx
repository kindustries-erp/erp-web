import type { Meta, StoryObj } from "@storybook/react";
import { sampleOverview } from "../../../test/insurance.data";
import { InsuranceStoryData } from "../../../test/insurance.story";
import { InsuranceBranchTable } from "./InsuranceBranchTable";

const meta: Meta<typeof InsuranceBranchTable> = {
  title: "V2/Core/SocialInsurance/InsuranceBranchTable",
  component: InsuranceBranchTable,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof InsuranceBranchTable>;

export const Default: Story = {
  args: {
    rows: sampleOverview().branches,
    loading: false,
    onOpen: () => undefined,
  },
};
