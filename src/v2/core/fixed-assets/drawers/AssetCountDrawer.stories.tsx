import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../test/fixedAssets.story";
import { AssetCountDrawer } from "./AssetCountDrawer";

const meta: Meta<typeof AssetCountDrawer> = {
  title: "V2/Core/FixedAssets/AssetCountDrawer",
  component: AssetCountDrawer,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetCountDrawer>;

export const Default: Story = {
  args: {
    countId: "k1",
    canUpdate: true,
    canDelete: true,
    onClose: () => undefined,
  },
};
