import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetRunPanel } from "./AssetRunPanel";

const meta: Meta<typeof AssetRunPanel> = {
  title: "V2/Core/FixedAssets/AssetRunPanel",
  component: AssetRunPanel,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetRunPanel>;

export const Default: Story = {
  args: { canApprove: true, onOpenAsset: () => undefined },
};

export const ReadOnly: Story = { args: { ...Default.args, canApprove: false } };
