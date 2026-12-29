import type { Meta, StoryObj } from "@storybook/react";
import { assetDetail } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetMovementModal } from "./AssetMovementModal";

const meta: Meta<typeof AssetMovementModal> = {
  title: "V2/Core/FixedAssets/AssetMovementModal",
  component: AssetMovementModal,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetMovementModal>;

export const Default: Story = {
  args: {
    type: "TRANSFER",
    asset: assetDetail(),
    today: "2027-01-10",
    saving: false,
    onClose: () => undefined,
    onSubmit: () => undefined,
  },
};

export const Adjust: Story = { args: { ...Default.args, type: "ADJUST" } };
export const Disposal: Story = { args: { ...Default.args, type: "DISPOSAL" } };
