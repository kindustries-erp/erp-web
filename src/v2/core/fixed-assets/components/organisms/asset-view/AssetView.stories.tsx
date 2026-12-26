import type { Meta, StoryObj } from "@storybook/react";
import { assetDetail } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetView } from "./AssetView";

const meta: Meta<typeof AssetView> = {
  title: "V2/Core/FixedAssets/AssetView",
  component: AssetView,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetView>;

export const Default: Story = { args: { asset: assetDetail() } };

export const Draft: Story = {
  args: {
    asset: assetDetail({ status: "DRAFT", inUseDate: null, monthlyAmount: 0 }),
  },
};
