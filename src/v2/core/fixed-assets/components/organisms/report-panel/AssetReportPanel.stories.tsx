import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetReportPanel } from "./AssetReportPanel";

const meta: Meta<typeof AssetReportPanel> = {
  title: "V2/Core/FixedAssets/AssetReportPanel",
  component: AssetReportPanel,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetReportPanel>;

export const Default: Story = {};
