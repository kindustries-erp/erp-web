import type { Meta, StoryObj } from "@storybook/react";
import { ROWS, sheetOf } from "../../../engine/pivot/pivot.fixtures";
import { SpreadsheetDownloadMenu } from "./SpreadsheetDownloadMenu";

const meta: Meta<typeof SpreadsheetDownloadMenu> = {
  title: "Core/Spreadsheet/SpreadsheetDownloadMenu",
  component: SpreadsheetDownloadMenu,
  args: {
    title: "Bảng tính ví dụ",
    activeSheetName: "Dữ liệu",
    getSource: () => ({
      sheets: [{ ...sheetOf("Data", ROWS), name: "Dữ liệu" }],
      activeSheetId: "Data",
    }),
    exportExcel: async () => new Blob([]),
  },
};
export default meta;
type Story = StoryObj<typeof SpreadsheetDownloadMenu>;

export const Default: Story = {};
export const WithNote: Story = {
  args: { note: "File này để xem, không nạp lại được." },
};
