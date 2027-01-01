import type { Meta, StoryObj } from "@storybook/react";
import { materializePivots, SpreadsheetPivotLayout } from "../../../model";
import {
  LABELS,
  pivotOf,
  pivotSheet,
  ROWS,
  sheetOf,
} from "../../../engine/pivot/pivot.fixtures";
import { SpreadsheetPivotPanel } from "./SpreadsheetPivotPanel";

const noop = () => {};
const story = (config = pivotOf(), rows = ROWS) => ({
  args: {
    config,
    result: materializePivots(
      [sheetOf("Data", rows), pivotSheet(config)],
      LABELS,
    ).pivots.Pivot,
    range: {
      text: "'Dữ liệu'!A1:E8",
      issue: null,
      dropped: [] as string[],
      submit: noop,
      startPick: noop,
    },
    onChange: noop,
    onHide: noop,
    onDetach: noop,
  },
});

const meta: Meta<typeof SpreadsheetPivotPanel> = {
  title: "Core/Spreadsheet/SpreadsheetPivotPanel",
  component: SpreadsheetPivotPanel,
  decorators: [
    (Story) => (
      <div className="relative flex h-[640px] justify-end">
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof SpreadsheetPivotPanel>;

export const Default: Story = story();
export const WithFilter: Story = story(
  pivotOf({ filters: [{ col: 2, title: "Loại", excluded: ["thu"] }] }),
);
export const NoFields: Story = story(
  pivotOf({ rows: [], cols: [], values: [] }),
);
export const Compact: Story = story(
  pivotOf({
    rows: [
      { col: 2, title: "Loại" },
      { col: 1, title: "Đối tượng" },
    ],
    options: {
      ...pivotOf().options,
      layout: SpreadsheetPivotLayout.COMPACT,
    },
  }),
);
export const SkippedCells: Story = story(
  pivotOf(),
  ROWS.map((r, i) => (i === 2 ? [...r.slice(0, 4), "chưa rõ"] : r)),
);
