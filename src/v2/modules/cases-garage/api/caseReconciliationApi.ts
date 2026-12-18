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

const blobGet = (url: string) =>
  v2HttpClient.get<Blob>(url, { responseType: "blob" }).catch(readBlobError);

/** Đối chiếu thu chi phiếu dịch vụ bằng file Excel. Không gửi chi nhánh: garage coi chi nhánh là field tùy chọn. */
export const caseReconciliationApi = {
  exportFile: async (scope: GarageReconScope) => {
    const body =
      "dateFrom" in scope
        ? { dateFrom: scope.dateFrom, dateTo: scope.dateTo }
        : { caseIds: [scope.caseId] };
    const res = await v2HttpClient
      .post<Blob>(`${CASE_RECONCILIATION_BASE}/export`, body, {
        responseType: "blob",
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
  preview: async (file: File) => {
    const form = new FormData();
    form.append("file", file, file.name);
    const { data } = await v2HttpClient.post<GarageReconApiDiff>(
      `${CASE_RECONCILIATION_BASE}/preview`,
      form,
      // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
  apply: async (batchId: string, changeIds: string[]) =>
    (
      await v2HttpClient.post<{ applied: number }>(
        `${CASE_RECONCILIATION_BASE}/${batchId}/apply`,
        { changeIds },
      )
    ).data,
  history: async (page: number, caseId?: string) =>
    (
      await v2HttpClient.get<ReconciliationHistoryPage>(
        `${CASE_RECONCILIATION_BASE}/history`,
        { params: { page, limit: HISTORY_LIMIT, caseId } },
      )
    ).data,
  downloadFile: async (batchId: string) =>
    (await blobGet(`${CASE_RECONCILIATION_BASE}/${batchId}/file`)).data,
  /** File kết quả sau khi áp: file upload kèm cột "Kết quả" từng dòng. */
  downloadResult: async (batchId: string) => {
    const res = await blobGet(
      `${CASE_RECONCILIATION_BASE}/${batchId}/file?variant=result`,
    );
    return {
      blob: res.data,
      fileName: fileNameOf(
        res.headers?.["content-disposition"],
        "doi-chieu-pdv-ket-qua.xlsx",
      ),
    };
  },
  discard: async (batchId: string) =>
    (
      await v2HttpClient.post<{ batchId: string; status: string }>(
        `${CASE_RECONCILIATION_BASE}/${batchId}/discard`,
      )
    ).data,
  revert: async (batchId: string, dryRun: boolean) =>
    (
      await v2HttpClient.post<{
        batchId: string;
        revertable: GarageReconApiChange[];
        skipped: GarageReconApiChange[];
      }>(`${CASE_RECONCILIATION_BASE}/${batchId}/revert`, { dryRun })
    ).data,
};

export type { ReconciliationRevertResult };
