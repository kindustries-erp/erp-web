import type { Meta, StoryObj } from "@storybook/react";
import { toAssetUseForm } from "../../../domain/fixedAssets.rules";
import { assetDetail } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetUseFormSections } from "./AssetUseFormSections";

const meta: Meta<typeof AssetUseFormSections> = {
  title: "V2/Core/FixedAssets/AssetUseFormSections",
  component: AssetUseFormSections,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetUseFormSections>;

export const Default: Story = {
  args: {
    asset: assetDetail(),
    form: toAssetUseForm(assetDetail()),
    errors: {},
    full: true,
    onChange: () => undefined,
  },
};

/** Chỉ sửa phần mô tả. */
export const Describe: Story = { args: { ...Default.args, full: false } };
