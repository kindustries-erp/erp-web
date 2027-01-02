import type { Meta, StoryObj } from "@storybook/react";
import { sampleSheet } from "../../../test/insurance.data";
import { InsuranceStoryData } from "../../../test/insurance.story";
import { InsuranceCompareTable } from "./InsuranceCompareTable";

const meta: Meta<typeof InsuranceCompareTable> = {
  title: "V2/Core/SocialInsurance/InsuranceCompareTable",
  component: InsuranceCompareTable,
  decorators: [
    (Story) => (
      <InsuranceStoryData>
        <Story />
      </InsuranceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof InsuranceCompareTable>;

export const Default: Story = {
  args: {
    rows: sampleSheet().rows,
    compared: true,
    loading: false,
    onOpen: () => undefined,
  },
};
