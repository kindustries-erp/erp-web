import type { SpreadsheetSheet } from "@/v2/core/spreadsheet-core";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const reconciliationWorkbookApi = {
  /** Tạo một bảng tính cá nhân của người đang đăng nhập. */
  create: async (payload: {
    title: string;
    activeSheetId: string;
    sheets: SpreadsheetSheet[];
  }) =>
    (
      await v2HttpClient.post<{ id: string }>(
        "/api/v2/spreadsheet-personal",
        payload,
      )
    ).data,
  /** File .xlsx dựng ở máy chủ, không lưu bảng tính nào. */
  exportExcel: async (title: string, sheets: SpreadsheetSheet[]) =>
    (
      await v2HttpClient.post<Blob>(
        "/api/v2/spreadsheet-personal/export",
        { title, sheets },
        { responseType: "blob" },
      )
    ).data,
};
