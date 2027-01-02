import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { postV2Multipart } from "@/v2/shared/api/v2Multipart";
import type {
  AttendanceCellPatch,
  AttendanceGrid,
  AttendanceImportResult,
  AttendanceOverview,
} from "../domain/attendance.types";

const BASE = "/api/v2/attendance-management";
const IMPORT_TIMEOUT_MS = 120_000;

/** Một bảng công: tháng `yyyy-MM` và chi nhánh. */
export interface SheetKey {
  period: string;
  branchId: string;
}

const get = async <T>(path: string, params: object) =>
  (await v2HttpClient.get<T>(`${BASE}/${path}`, { params })).data;

export const attendanceApi = {
  overview: (period: string) => get<AttendanceOverview>("overview", { period }),
  grid: (sheet: SheetKey) => get<AttendanceGrid>("grid", sheet),
  saveCells: async (sheet: SheetKey, cells: AttendanceCellPatch[]) =>
    (await v2HttpClient.put(`${BASE}/cells`, { ...sheet, cells })).data,
  setStandardDays: async (sheet: SheetKey, standardDays: number) =>
    (
      await v2HttpClient.put(`${BASE}/standard-days`, {
        ...sheet,
        standardDays,
      })
    ).data,
  lock: async (sheet: SheetKey) =>
    (await v2HttpClient.post(`${BASE}/lock`, sheet)).data,
  reopen: async (sheetId: string, reason: string) =>
    (await v2HttpClient.post(`${BASE}/sheets/${sheetId}/reopen`, { reason }))
      .data,
  template: async (sheet: SheetKey) =>
    (
      await v2HttpClient.get<Blob>(`${BASE}/template`, {
        params: sheet,
        responseType: "blob",
      })
    ).data,
  importFile: (sheet: SheetKey, file: File, dryRun: boolean) =>
    postV2Multipart<AttendanceImportResult>(
      `${BASE}/import?period=${sheet.period}&branchId=${sheet.branchId}&dryRun=${dryRun}`,
      file,
      { timeoutMs: IMPORT_TIMEOUT_MS },
    ),
};
