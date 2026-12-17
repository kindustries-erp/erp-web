import { SpreadsheetCellFormat, SpreadsheetCellAlign } from "../../../model";
import type { Meta, StoryObj } from "@storybook/react";
import { evaluateWorkbook } from "../../../model";
import { SpreadsheetGrid } from "./SpreadsheetGrid";

const demoSheet = {
  id: "s1",
  name: "Sheet1",
  rowCount: 15,
  colCount: 8,
  freezeRow: 1,
  freezeCol: 1,
  filterRow: 0,
  cells: {
    A1: { raw: "Hạng mục", style: { bold: true, bg: "#f3f4f6" } },
    B1: {
      raw: "Số tiền",
      style: { bold: true, bg: "#f3f4f6", align: SpreadsheetCellAlign.RIGHT },
    },
    A2: { raw: "Chi phí A" },
    B2: {
      raw: "1500000",
      style: { format: SpreadsheetCellFormat.CURRENCY_VND },
    },
    A3: { raw: "Tổng", style: { bold: true } },
    B3: {
      raw: "=SUM(B2:B2)",
      style: { bold: true, format: SpreadsheetCellFormat.CURRENCY_VND },
    },
  },
};

const meta: Meta<typeof SpreadsheetGrid> = {
  title: "Core/Spreadsheet/SpreadsheetGrid",
  component: SpreadsheetGrid,
  args: {
    sheet: demoSheet,
    evalMap: evaluateWorkbook([demoSheet]).s1,
    visibleRows: null,
    selection: { start: { row: 0, col: 0 }, end: { row: 0, col: 0 } },
    editingAddr: null,
    editingSource: null,
    editingValue: "",
    onSelect: () => undefined,
    onStartEdit: () => undefined,
    onCommitEdit: () => undefined,
    onCancelEdit: () => undefined,
    onChangeEditingValue: () => undefined,
    onClearRange: () => undefined,
    onResizeCol: () => undefined,
    onApplyFilter: () => undefined,
    onSort: () => undefined,
    onCopyText: () => "",
    onCutDone: () => undefined,
    onPasteText: () => undefined,
    onUndo: () => undefined,
    onRedo: () => undefined,
    onSave: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof SpreadsheetGrid>;

export const Default: Story = {};
