import type { Meta, StoryObj } from "@storybook/react";
import { AssetStoryData } from "../../../test/fixedAssets.story";
import { AssetAllocationEditor } from "./AssetAllocationEditor";

const meta: Meta<typeof AssetAllocationEditor> = {
  title: "V2/Core/FixedAssets/AssetAllocationEditor",
  component: AssetAllocationEditor,
  decorators: [
    (Story) => (
      <AssetStoryData>
        <Story />
      </AssetStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AssetAllocationEditor>;

export const Default: Story = { args: { rows: [], onChange: () => undefined } };

/** Tổng tỷ lệ chưa đủ 100%. */
export const Invalid: Story = {
  args: {
    rows: [
      {
        branchId: "pq",
        branchName: "Phổ Quang",
        expenseAccountId: null,
        percent: 70,
      },
    ],
    error: "allocation",
    onChange: () => undefined,
  },
};
