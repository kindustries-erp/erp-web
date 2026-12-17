import type {
  ReconciliationBatch,
  ReconciliationExportInput,
  ReconciliationHistoryPage,
  ReconciliationDiff,
  ReconciliationRevertResult,
} from "@/v2/core/reconciliation";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASHFLOW_NETOFF_BASE } from "./cashflowNetoffApi";
import type { CashflowSourceType } from "./dtos/cashflowManagement.dto";

export const CASHFLOW_RECONCILIATION_BASE = `${CASHFLOW_NETOFF_BASE}/reconciliation`;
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

export const cashflowReconciliationApi = {
  exportFile: async (
    sourceType: CashflowSourceType,
    { accountId, dateFrom, dateTo }: ReconciliationExportInput,
  ) => {
    const { data } = await v2HttpClient
      .post<Blob>(
        `${CASHFLOW_RECONCILIATION_BASE}/export`,
        { sourceType, accountId: accountId ?? undefined, dateFrom, dateTo },
        { responseType: "blob" },
      )
      .catch(readBlobError);
    return data;
  },
  preview: async (file: File) => {
    const form = new FormData();
    form.append("file", file, file.name);
    const { data } = await v2HttpClient.post<ReconciliationDiff>(
      `${CASHFLOW_RECONCILIATION_BASE}/preview`,
      form,
      // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
  apply: async (batchId: string, changeIds: string[]) =>
    (
      await v2HttpClient.post<{ applied: number }>(
        `${CASHFLOW_RECONCILIATION_BASE}/${batchId}/apply`,
        { changeIds },
      )
    ).data,
  history: async (sourceType: CashflowSourceType, page: number) =>
    (
      await v2HttpClient.get<ReconciliationHistoryPage>(
        `${CASHFLOW_RECONCILIATION_BASE}/history`,
        { params: { sourceType, page, limit: HISTORY_LIMIT } },
      )
    ).data,
  downloadFile: async (batch: ReconciliationBatch) => {
    const { data } = await v2HttpClient
      .get<Blob>(`${CASHFLOW_RECONCILIATION_BASE}/${batch.id}/file`, {
        responseType: "blob",
      })
      .catch(readBlobError);
    return data;
  },
  revert: async (batchId: string, dryRun: boolean) =>
    (
      await v2HttpClient.post<ReconciliationRevertResult>(
        `${CASHFLOW_RECONCILIATION_BASE}/${batchId}/revert`,
        { dryRun },
      )
    ).data,
};
