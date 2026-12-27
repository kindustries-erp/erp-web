import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetMonthSelect } from "./AssetSelects";

const meta: Meta<typeof AssetMonthSelect> = {
  title: "V2/Core/FixedAssets/AssetSelects",
  component: AssetMonthSelect,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetMonthSelect>;

export const Default: Story = {
  args: { value: "2027-01", label: "Tháng", onChange: () => undefined },
};
