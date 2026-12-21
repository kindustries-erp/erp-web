import type {
  ReconciliationBatch,
  ReconciliationExportInput,
  ReconciliationHistoryPage,
  ReconciliationDiff,
  ReconciliationRevertResult,
} from "@/v2/core/reconciliation";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASHFLOW_NETOFF_BASE } from "./cashflowNetoffApi";
import type { CashflowSourceType } from "./dtos/cashflowManagement.dto";

export const RECONCILIATION_FINANCE_BASE = `${CASHFLOW_NETOFF_BASE}/reconciliation`;
const HISTORY_LIMIT = 20;

/** `a.xlsx` → `a-ket-qua.xlsx`, cùng quy tắc tên file kết quả của server. */
export const reconciliationResultFileName = (fileName: string | null) =>
  `${(fileName ?? "doi-chieu.xlsx").replace(/\.xlsx$/i, "")}-ket-qua.xlsx`;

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

export const reconciliationFinanceApi = {
  exportFile: async (
    sourceType: CashflowSourceType,
    { accountId, dateFrom, dateTo }: ReconciliationExportInput,
  ) => {
    const { data } = await v2HttpClient
      .post<Blob>(
        `${RECONCILIATION_FINANCE_BASE}/export`,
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
      `${RECONCILIATION_FINANCE_BASE}/preview`,
      form,
      // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
  /** Lệnh ghi trả `FlowResult`; số liệu đổi sau xem trước thì 400 kèm `issues`. */
  apply: (batchId: string, changeIds: string[]) =>
    flowRequest<{ batchId: string; applied: number }>({
      url: `${RECONCILIATION_FINANCE_BASE}/${batchId}/apply`,
      body: { changeIds },
    }),
  discard: (batchId: string) =>
    flowRequest<{ batchId: string; status: "DISCARDED" }>({
      url: `${RECONCILIATION_FINANCE_BASE}/${batchId}/discard`,
    }),
  history: async (sourceType: CashflowSourceType, page: number) =>
    (
      await v2HttpClient.get<ReconciliationHistoryPage>(
        `${RECONCILIATION_FINANCE_BASE}/history`,
        { params: { sourceType, page, limit: HISTORY_LIMIT } },
      )
    ).data,
  downloadFile: async (batch: ReconciliationBatch) => {
    const { data } = await v2HttpClient
      .get<Blob>(`${RECONCILIATION_FINANCE_BASE}/${batch.id}/file`, {
        responseType: "blob",
      })
      .catch(readBlobError);
    return data;
  },
  /** File kết quả sau khi áp: file upload kèm cột "Kết quả" từng dòng. */
  downloadResult: async (batch: ReconciliationBatch) => {
    const { data } = await v2HttpClient
      .get<Blob>(`${RECONCILIATION_FINANCE_BASE}/${batch.id}/file`, {
        params: { variant: "result" },
        responseType: "blob",
      })
      .catch(readBlobError);
    return data;
  },
  revert: (batchId: string, dryRun: boolean) =>
    flowRequest<ReconciliationRevertResult & { batchId: string }>({
      url: `${RECONCILIATION_FINANCE_BASE}/${batchId}/revert`,
      body: { dryRun },
    }),
};
