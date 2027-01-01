import type { SheetKey } from "@/v2/core/attendance";
import type { PayrollImportResult } from "@/v2/core/payroll";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { postV2Multipart } from "@/v2/shared/api/v2Multipart";
import type {
  InsuranceOverview,
  InsuranceSheet,
} from "../domain/insurance.types";

const BASE = "/api/v2/social-insurance-finance";
const IMPORT_TIMEOUT_MS = 120_000;

const get = async <T>(path: string, params: object) =>
  (await v2HttpClient.get<T>(`${BASE}/${path}`, { params })).data;
const download = async (path: string, params: object) =>
  (
    await v2HttpClient.get<Blob>(`${BASE}/${path}`, {
      params,
      responseType: "blob",
    })
  ).data;

export const insuranceApi = {
  overview: (period: string) => get<InsuranceOverview>("overview", { period }),
  sheet: (sheet: SheetKey) => get<InsuranceSheet>("sheet", sheet),
  exportSheet: (sheet: SheetKey) => download("sheet/export", sheet),
  template: (sheet: SheetKey) => download("c12/template", sheet),
  importC12: (sheet: SheetKey, file: File, dryRun: boolean) =>
    postV2Multipart<PayrollImportResult>(
      `${BASE}/c12/import?period=${sheet.period}&branchId=${sheet.branchId}&dryRun=${dryRun}`,
      file,
      { timeoutMs: IMPORT_TIMEOUT_MS },
    ),
  removeC12: async (sheet: SheetKey) =>
    (await v2HttpClient.delete(`${BASE}/c12`, { params: sheet })).data,
  saveNote: async (sheet: SheetKey, key: string, note: string | null) =>
    (await v2HttpClient.put(`${BASE}/notes`, { ...sheet, key, note })).data,
  saveCode: async (sheet: SheetKey, employeeId: string, code: string) =>
    (await v2HttpClient.put(`${BASE}/codes`, { ...sheet, employeeId, code }))
      .data,
};
