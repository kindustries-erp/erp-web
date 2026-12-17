import type { SpreadsheetSheet } from "@/v2/core/spreadsheet-core";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";

export interface SpreadsheetPersonalSummary {
  id: string;
  title: string;
  description: string | null;
  activeSheetId: string | null;
  sheetCount: number;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface SpreadsheetPersonalDetail extends SpreadsheetPersonalSummary {
  sheets: SpreadsheetSheet[];
  extraData: Record<string, unknown>;
}

export type SpreadsheetPersonalListResponse =
  V2PaginatedResponse<SpreadsheetPersonalSummary>;

export interface SaveSpreadsheetPersonalPayload {
  title: string;
  description?: string | null;
  activeSheetId?: string | null;
  sheets: SpreadsheetSheet[];
  /** Chỉ khi cập nhật: `updatedAt` bản đang sửa; server đã đổi thì trả 409 `SPREADSHEET_STALE`. */
  expectedUpdatedAt?: string;
}

/** Mã lỗi 409 khi bản trên server mới hơn bản đang sửa. */
export const SPREADSHEET_STALE_CODE = "SPREADSHEET_STALE";

export interface QuerySpreadsheetPersonalParams {
  page?: number;
  pageSize?: number;
  search?: string;
  deleted?: "only";
}
