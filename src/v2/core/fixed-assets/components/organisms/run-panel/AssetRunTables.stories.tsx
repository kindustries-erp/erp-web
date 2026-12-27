import type { Meta, StoryObj } from "@storybook/react";
import { runPreview } from "../../../test/fixedAssets.data";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { RunBranchTable } from "./AssetRunTables";

const meta: Meta<typeof RunBranchTable> = {
  title: "V2/Core/FixedAssets/AssetRunTables",
  component: RunBranchTable,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof RunBranchTable>;

export const Default: Story = {
  args: {
    rows: runPreview().branches,
    loading: false,
    canApprove: true,
    onPost: () => undefined,
    onReopen: () => undefined,
  },
};
