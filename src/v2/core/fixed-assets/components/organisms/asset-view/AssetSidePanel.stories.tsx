import type { Meta, StoryObj } from "@storybook/react";
import { assetDetail } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetSidePanel } from "./AssetSidePanel";

const meta: Meta<typeof AssetSidePanel> = {
  title: "V2/Core/FixedAssets/AssetSidePanel",
  component: AssetSidePanel,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetSidePanel>;

export const Default: Story = { args: { asset: assetDetail() } };

export const Draft: Story = {
  args: {
    asset: assetDetail({ status: "DRAFT", inUseDate: null, monthlyAmount: 0 }),
  },
};
