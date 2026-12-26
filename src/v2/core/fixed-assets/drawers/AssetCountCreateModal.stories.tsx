import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../test/fixedAssets.story";
import { AssetCountCreateModal } from "./AssetCountCreateModal";

const meta: Meta<typeof AssetCountCreateModal> = {
  title: "V2/Core/FixedAssets/AssetCountCreateModal",
  component: AssetCountCreateModal,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetCountCreateModal>;

export const Default: Story = {
  args: {
    branchId: null,
    onClose: () => undefined,
    onCreated: () => undefined,
  },
};
