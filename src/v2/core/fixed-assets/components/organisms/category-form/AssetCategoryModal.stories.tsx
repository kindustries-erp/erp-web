import type { Meta, StoryObj } from "@storybook/react";
import {
  AssetStoryData,
  sampleCategory,
} from "../../../test/fixedAssets.story";
import { AssetCategoryModal } from "./AssetCategoryModal";

const meta: Meta<typeof AssetCategoryModal> = {
  title: "V2/Core/FixedAssets/AssetCategoryModal",
  component: AssetCategoryModal,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetCategoryModal>;

export const Default: Story = {
  args: {
    open: true,
    row: null,
    saving: false,
    onClose: () => undefined,
    onSubmit: () => undefined,
  },
};

export const Edit: Story = { args: { ...Default.args, row: sampleCategory } };
