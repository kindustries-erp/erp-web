import type { Meta, StoryObj } from "@storybook/react";
import { V2TablePinnedSearch } from "./V2StandardTable.pinnedsearch";

const meta: Meta<typeof V2TablePinnedSearch> = {
  title: "Components/Organisms/V2StandardTable/V2TablePinnedSearch",
  component: V2TablePinnedSearch,
  args: { onClear: () => {} },
};

export default meta;
type Story = StoryObj<typeof V2TablePinnedSearch>;

export const Default: Story = { args: { value: "30A" } };

export const LongKeyword: Story = {
  args: { value: "Công ty TNHH thương mại dịch vụ vận tải và du lịch" },
};
