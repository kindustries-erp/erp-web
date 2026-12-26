import type { Meta, StoryObj } from "@storybook/react";
import { countDetail } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetCountLines } from "./AssetCountLines";

const meta: Meta<typeof AssetCountLines> = {
  title: "V2/Core/FixedAssets/AssetCountLines",
  component: AssetCountLines,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetCountLines>;

export const Default: Story = {
  args: { lines: countDetail().lines, editable: true, onEdit: () => undefined },
};

export const Closed: Story = { args: { ...Default.args, editable: false } };
