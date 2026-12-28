import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../test/fixedAssets.story";
import { OpeningImportDrawer } from "./OpeningImportDrawer";

const meta: Meta<typeof OpeningImportDrawer> = {
  title: "V2/Core/FixedAssets/OpeningImportDrawer",
  component: OpeningImportDrawer,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OpeningImportDrawer>;

export const Default: Story = { args: { onClose: () => undefined } };
