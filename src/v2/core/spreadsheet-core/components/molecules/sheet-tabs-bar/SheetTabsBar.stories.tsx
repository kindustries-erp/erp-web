import type { Meta, StoryObj } from "@storybook/react";
import { SheetTabsBar } from "./SheetTabsBar";

const meta: Meta<typeof SheetTabsBar> = {
  title: "Core/Spreadsheet/SheetTabsBar",
  component: SheetTabsBar,
  args: {
    sheets: [
      { id: "s1", name: "Sheet1" },
      { id: "s2", name: "TongHop" },
    ],
    activeSheetId: "s1",
    stats: { sum: 1500000, avg: 500000, count: 3, numericCount: 3 },
    onSelectSheet: () => undefined,
    onAddSheet: () => undefined,
    onRenameSheet: () => undefined,
    onRemoveSheet: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof SheetTabsBar>;

export const Default: Story = {};
export const SelectOnly: Story = {
  args: {
    onAddSheet: undefined,
    onRenameSheet: undefined,
    onRemoveSheet: undefined,
  },
};
