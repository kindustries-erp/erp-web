import type {
  ReconciliationBatch,
  ReconciliationComparison,
  ReconciliationHistoryPage,
  ReconciliationRevertResult,
} from "@/v2/core/reconciliation";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  GarageReconApiChange,
  GarageReconApiDiff,
  GarageReconScope,
} from "../domain/caseReconciliation.type";
import type {
  GarageReconDraftRow,
  GarageReconWebSession,
  GarageReconWebView,
} from "../domain/garageReconWeb.type";

import { fileNameOf, readBlobError } from "./garageRequest";

export { fileNameOf };

export const RECONCILIATION_GARAGE_BASE =
  "/api/v2/cashflow-garage/reconciliation";
const HISTORY_LIMIT = 20;
const WEB_SESSIONS = `${RECONCILIATION_GARAGE_BASE}/web-sessions`;

const scopeBody = (scope: GarageReconScope) =>
  "dateFrom" in scope
    ? { dateFrom: scope.dateFrom, dateTo: scope.dateTo }
    : { caseIds: [scope.caseId] };

const blobGet = (url: string) =>
  v2HttpClient.get<Blob>(url, { responseType: "blob" }).catch(readBlobError);

/** Ghi, lịch sử và hoàn tác đối soát phiếu dịch vụ. Không gửi chi nhánh: garage coi chi nhánh là field tùy chọn. */
export const reconciliationGarageApi = {
  /** Lệnh ghi trả `FlowResult`; phiếu của PDV đổi sau xem trước thì 400 kèm `issues`. */
  apply: (batchId: string, changeIds: string[]) =>
    flowRequest<{ batchId: string; applied: number; voucherIds: string[] }>({
      url: `${RECONCILIATION_GARAGE_BASE}/${batchId}/apply`,
      body: { changeIds },
    }),
  history: async (page: number, caseId?: string) =>
    (
      await v2HttpClient.get<ReconciliationHistoryPage>(
        `${RECONCILIATION_GARAGE_BASE}/history`,
        { params: { page, limit: HISTORY_LIMIT, caseId } },
      )
    ).data,
  detail: async (batchId: string) =>
    (
      await v2HttpClient.get<
        ReconciliationBatch & { changes: GarageReconApiChange[] }
      >(`${RECONCILIATION_GARAGE_BASE}/${batchId}`)
    ).data,
  /** Không có `fromId` thì so với lần ghi liền trước. */
  compare: async (toId: string, fromId: string | null) =>
    (
      await v2HttpClient.get<ReconciliationComparison>(
        `${RECONCILIATION_GARAGE_BASE}/compare`,
        { params: { toId, fromId: fromId ?? undefined } },
      )
    ).data,
  downloadFile: async (batchId: string) =>
    (await blobGet(`${RECONCILIATION_GARAGE_BASE}/${batchId}/file`)).data,
  /** File kết quả sau khi áp: file upload kèm cột "Kết quả" từng dòng. */
  downloadResult: async (batchId: string) => {
    const res = await blobGet(
      `${RECONCILIATION_GARAGE_BASE}/${batchId}/file?variant=result`,
    );
    return {
      blob: res.data,
      fileName: fileNameOf(
        res.headers?.["content-disposition"],
        "doi-chieu-pdv-ket-qua.xlsx",
      ),
    };
  },
  discard: (batchId: string) =>
    flowRequest<{ batchId: string; status: "DISCARDED" }>({
      url: `${RECONCILIATION_GARAGE_BASE}/${batchId}/discard`,
    }),
  revert: (batchId: string, dryRun: boolean) =>
    flowRequest<{
      batchId: string;
      revertable: GarageReconApiChange[];
      skipped: GarageReconApiChange[];
    }>({
      url: `${RECONCILIATION_GARAGE_BASE}/${batchId}/revert`,
      body: { dryRun },
    }),
};

/** Phiên đối soát trên web. Sai `version` (nháp đã đổi ở tab khác) thì máy chủ trả 409. */
export const garageReconWebApi = {
  /** Còn nháp cùng phạm vi thì trả lại phiên cũ, không thì lấy số liệu mới. */
  open: async (scope: GarageReconScope) =>
    (
      await v2HttpClient.post<GarageReconWebView>(
        WEB_SESSIONS,
        scopeBody(scope),
      )
    ).data,
  /** Các phiên của chính người dùng còn ô đã điền, mới nhất trước. */
  list: async () =>
    (await v2HttpClient.get<GarageReconWebSession[]>(WEB_SESSIONS)).data,
  get: async (id: string) =>
    (await v2HttpClient.get<GarageReconWebView>(`${WEB_SESSIONS}/${id}`)).data,
  saveDraft: async (id: string, version: number, rows: GarageReconDraftRow[]) =>
    (
      await v2HttpClient.put<{ version: number; savedAt: string }>(
        `${WEB_SESSIONS}/${id}/draft`,
        { version, rows },
      )
    ).data,
  refresh: async (id: string, version: number) =>
    (
      await v2HttpClient.post<GarageReconWebView>(
        `${WEB_SESSIONS}/${id}/refresh`,
        { version },
      )
    ).data,
  preview: async (id: string, version: number) =>
    (
      await v2HttpClient.post<GarageReconApiDiff>(
        `${WEB_SESSIONS}/${id}/preview`,
        { version },
      )
    ).data,
};

export type { ReconciliationRevertResult };
