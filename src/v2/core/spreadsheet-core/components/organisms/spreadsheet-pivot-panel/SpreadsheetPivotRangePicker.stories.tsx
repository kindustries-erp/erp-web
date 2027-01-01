import type { Meta, StoryObj } from "@storybook/react";
import { PivotRangeError } from "../../../model";
import { SpreadsheetPivotRangePicker } from "./SpreadsheetPivotRangePicker";

const noop = () => {};
const meta: Meta<typeof SpreadsheetPivotRangePicker> = {
  title: "Core/Spreadsheet/SpreadsheetPivotRangePicker",
  component: SpreadsheetPivotRangePicker,
  args: {
    picking: { name: "Pivot 1", text: "'Dữ liệu'!A1:E8", issue: null },
    onConfirm: noop,
    onCancel: noop,
  },
};
export default meta;
type Story = StoryObj<typeof SpreadsheetPivotRangePicker>;

export const Default: Story = {};
export const NoData: Story = {
  args: {
    picking: {
      name: "Pivot 1",
      text: "'Dữ liệu'!J1:K2",
      issue: { code: PivotRangeError.NO_DATA },
    },
  },
};
