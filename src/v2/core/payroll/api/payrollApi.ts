import type { SheetKey } from "@/v2/core/attendance";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { postV2Multipart } from "@/v2/shared/api/v2Multipart";
import type {
  PayItemKind,
  PayrollImportResult,
  PayrollOverview,
  PayrollProfile,
  PayrollProfileInput,
  PayrollProfileRow,
  PayrollSetting,
  PayrollSheet,
  PayrollSummary,
  StatutoryRules,
  SummaryGroup,
} from "../domain/payroll.types";

const BASE = "/api/v2/payroll-finance";
const IMPORT_TIMEOUT_MS = 120_000;

/** File Excel nạp được: hồ sơ lương hoặc khoản phát sinh. */
export type PayrollImportKind = "profiles" | "items";

export interface PayItemPatch {
  employeeId: string;
  kind: PayItemKind;
  /** 0: xóa khoản này. */
  amount: number;
  note: string | null;
}

export interface SummaryQuery {
  from: string;
  to: string;
  groupBy: SummaryGroup;
}

const get = async <T>(path: string, params?: object) =>
  (await v2HttpClient.get<T>(`${BASE}/${path}`, { params })).data;
const download = async (path: string, params: object) =>
  (
    await v2HttpClient.get<Blob>(`${BASE}/${path}`, {
      params,
      responseType: "blob",
    })
  ).data;

export const payrollApi = {
  overview: (period: string) => get<PayrollOverview>("overview", { period }),
  summary: (query: SummaryQuery) => get<PayrollSummary>("summary", query),
  sheet: (sheet: SheetKey) => get<PayrollSheet>("sheet", sheet),
  exportSheet: (sheet: SheetKey) => download("sheet/export", sheet),
  lock: async (sheet: SheetKey) =>
    (await v2HttpClient.post(`${BASE}/runs`, sheet)).data,
  reopen: async (runId: string, reason: string) =>
    (await v2HttpClient.post(`${BASE}/runs/${runId}/reopen`, { reason })).data,
  saveItems: async (sheet: SheetKey, items: PayItemPatch[]) =>
    (await v2HttpClient.put(`${BASE}/items`, { ...sheet, items })).data,
  profiles: (sheet: SheetKey) => get<PayrollProfileRow[]>("profiles", sheet),
  history: (employeeId: string) =>
    get<PayrollProfile[]>("profiles/history", { employeeId }),
  saveProfile: async (input: PayrollProfileInput) =>
    (await v2HttpClient.put(`${BASE}/profiles`, input)).data,
  removeProfile: async (id: string) =>
    (await v2HttpClient.delete(`${BASE}/profiles/${id}`)).data,
  settings: () => get<PayrollSetting[]>("settings"),
  saveSetting: async (input: {
    effectiveFrom: string;
    rules: StatutoryRules;
    note: string | null;
  }) => (await v2HttpClient.put(`${BASE}/settings`, input)).data,
  approveSetting: async (row: PayrollSetting) =>
    (
      await v2HttpClient.post(`${BASE}/settings/${row.id}/approve`, {
        updatedAt: row.updatedAt,
      })
    ).data,
  template: (kind: PayrollImportKind, sheet: SheetKey) =>
    download(`${kind}/template`, sheet),
  importFile: (
    kind: PayrollImportKind,
    sheet: SheetKey,
    file: File,
    dryRun: boolean,
  ) =>
    postV2Multipart<PayrollImportResult>(
      `${BASE}/${kind}/import?period=${sheet.period}&branchId=${sheet.branchId}&dryRun=${dryRun}`,
      file,
      { timeoutMs: IMPORT_TIMEOUT_MS },
    ),
};
