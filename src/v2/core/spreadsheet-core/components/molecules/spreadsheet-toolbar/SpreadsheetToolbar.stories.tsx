import { SpreadsheetCellFormat, SpreadsheetCellAlign } from "../../../model";
import type { Meta, StoryObj } from "@storybook/react";
import { SpreadsheetToolbar } from "./SpreadsheetToolbar";

const meta: Meta<typeof SpreadsheetToolbar> = {
  title: "Core/Spreadsheet/SpreadsheetToolbar",
  component: SpreadsheetToolbar,
  args: {
    canUndo: true,
    canRedo: false,
    hasFilter: false,
    freezeRow: 1,
    activeStyle: {
      bold: true,
      format: SpreadsheetCellFormat.CURRENCY_VND,
      align: SpreadsheetCellAlign.RIGHT,
    },
    onUndo: () => undefined,
    onRedo: () => undefined,
    onApplyStyle: () => undefined,
    onApplyBorder: () => undefined,
    onClearFormat: () => undefined,
    onToggleFilter: () => undefined,
    onFreeze: () => undefined,
    onSortAsc: () => undefined,
    onSortDesc: () => undefined,
    onAddRow: () => undefined,
    onAddCol: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof SpreadsheetToolbar>;

export const Default: Story = {};
