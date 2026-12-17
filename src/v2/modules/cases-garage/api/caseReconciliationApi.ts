import type {
  ReconciliationHistoryPage,
  ReconciliationRevertResult,
} from "@/v2/core/reconciliation";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  GarageReconApiChange,
  GarageReconApiDiff,
  GarageReconScope,
} from "../domain/caseReconciliation.type";

import { branchHeaders } from "./garageRequest";

export const CASE_RECONCILIATION_BASE =
  "/api/v2/cashflow-garage/reconciliation";
const HISTORY_LIMIT = 20;

/** Tải dạng blob thì body lỗi cũng là blob: đổi lại JSON để hiện đúng thông báo của server. */
async function readBlobError(error: unknown): Promise<never> {
  const response = (error as { response?: { data?: unknown } })?.response;
  if (response?.data instanceof Blob) {
    try {
      response.data = JSON.parse(await response.data.text());
    } catch {
      // Body không phải JSON: giữ nguyên, caller hiện thông báo mặc định.
    }
  }
  throw error;
}

/** Tên file trong `Content-Disposition` (ưu tiên `filename*` UTF-8). */
export function fileNameOf(header: unknown, fallback: string): string {
  const text = typeof header === "string" ? header : "";
  const utf = /filename\*=UTF-8''([^;]+)/i.exec(text);
  if (utf) return decodeURIComponent(utf[1]);
  const plain = /filename="?([^";]+)"?/i.exec(text);
  return plain?.[1] ?? fallback;
}

const blobGet = async (url: string, branchId?: string) => {
  const res = await v2HttpClient
    .get<Blob>(url, { responseType: "blob", ...branchHeaders(branchId) })
    .catch(readBlobError);
  return res;
};

/** Đối chiếu thu chi phiếu dịch vụ bằng file Excel. */
export const caseReconciliationApi = {
  exportFile: async (scope: GarageReconScope, branchId?: string) => {
    const body =
      "dateFrom" in scope
        ? { dateFrom: scope.dateFrom, dateTo: scope.dateTo }
        : { caseIds: [scope.caseId] };
    const res = await v2HttpClient
      .post<Blob>(`${CASE_RECONCILIATION_BASE}/export`, body, {
        responseType: "blob",
        ...branchHeaders(branchId),
      })
      .catch(readBlobError);
    return {
      blob: res.data,
      fileName: fileNameOf(
        res.headers?.["content-disposition"],
        "doi-chieu-pdv.xlsx",
      ),
    };
  },
  preview: async (file: File, branchId?: string) => {
    const form = new FormData();
    form.append("file", file, file.name);
    const { data } = await v2HttpClient.post<GarageReconApiDiff>(
      `${CASE_RECONCILIATION_BASE}/preview`,
      form,
      // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
      {
        headers: {
          "Content-Type": "multipart/form-data",
          ...branchHeaders(branchId).headers,
        },
      },
    );
    return data;
  },
  apply: async (batchId: string, changeIds: string[], branchId?: string) =>
    (
      await v2HttpClient.post<{ applied: number }>(
        `${CASE_RECONCILIATION_BASE}/${batchId}/apply`,
        { changeIds },
        branchHeaders(branchId),
      )
    ).data,
  history: async (page: number, caseId?: string, branchId?: string) =>
    (
      await v2HttpClient.get<ReconciliationHistoryPage>(
        `${CASE_RECONCILIATION_BASE}/history`,
        {
          params: { page, limit: HISTORY_LIMIT, caseId },
          ...branchHeaders(branchId),
        },
      )
    ).data,
  downloadFile: async (batchId: string, branchId?: string) =>
    (await blobGet(`${CASE_RECONCILIATION_BASE}/${batchId}/file`, branchId))
      .data,
  revert: async (batchId: string, dryRun: boolean, branchId?: string) =>
    (
      await v2HttpClient.post<{
        batchId: string;
        revertable: GarageReconApiChange[];
        skipped: GarageReconApiChange[];
      }>(
        `${CASE_RECONCILIATION_BASE}/${batchId}/revert`,
        { dryRun },
        branchHeaders(branchId),
      )
    ).data,
};

export type { ReconciliationRevertResult };
