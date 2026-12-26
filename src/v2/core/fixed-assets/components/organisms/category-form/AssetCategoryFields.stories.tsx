import type { Meta, StoryObj } from "@storybook/react";
import {
  AssetStoryData,
  sampleCategory,
} from "../../../test/fixedAssets.story";
import { AssetCategoryFields } from "./AssetCategoryFields";

const meta: Meta<typeof AssetCategoryFields> = {
  title: "V2/Core/FixedAssets/AssetCategoryFields",
  component: AssetCategoryFields,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetCategoryFields>;

export const Default: Story = {
  args: {
    form: sampleCategory,
    touched: false,
    existing: true,
    onChange: () => undefined,
  },
};

export const Errors: Story = {
  args: {
    ...Default.args,
    touched: true,
    existing: false,
    form: { ...sampleCategory, code: "", name: "" },
  },
};
