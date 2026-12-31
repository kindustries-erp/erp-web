import type { SpreadsheetSheet } from "@/v2/core/spreadsheet-core";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

/** Tạo một bảng tính cá nhân của người đang đăng nhập. */
export const garageReconWorkbookApi = {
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
};
