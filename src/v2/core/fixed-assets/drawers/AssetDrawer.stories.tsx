import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../test/fixedAssets.story";
import { AssetDrawer } from "./AssetDrawer";

const meta: Meta<typeof AssetDrawer> = {
  title: "V2/Core/FixedAssets/AssetDrawer",
  component: AssetDrawer,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetDrawer>;

export const Default: Story = {
  args: {
    assetId: "a1",
    canUpdate: true,
    canDelete: true,
    onClose: () => undefined,
  },
};

export const Edit: Story = { args: { ...Default.args, initialMode: "edit" } };
