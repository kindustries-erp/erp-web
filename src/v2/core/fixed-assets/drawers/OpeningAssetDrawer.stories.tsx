import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../test/fixedAssets.story";
import { OpeningAssetDrawer } from "./OpeningAssetDrawer";

const meta: Meta<typeof OpeningAssetDrawer> = {
  title: "V2/Core/FixedAssets/OpeningAssetDrawer",
  component: OpeningAssetDrawer,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OpeningAssetDrawer>;

export const Default: Story = {
  args: { branchId: null, onClose: () => undefined },
};
