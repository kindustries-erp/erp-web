import type { ReconciliationDiff } from "@/v2/core/reconciliation";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  FinanceReconDraftRow,
  FinanceReconScope,
  FinanceReconSession,
  FinanceReconView,
} from "../domain/financeRecon.type";
import { RECONCILIATION_FINANCE_BASE } from "./reconciliationFinanceApi";

const WEB_SESSIONS = `${RECONCILIATION_FINANCE_BASE}/web-sessions`;

export interface FinanceReconApiDiff extends ReconciliationDiff {
  /** Số hàng trong `errors` → khóa nháp. */
  draftKeys: Record<string, string>;
}

/** Phiên đối soát trên web. Sai `version` (nháp đã đổi ở tab khác) thì máy chủ trả 409. */
export const financeReconWebApi = {
  /** Còn nháp cùng nguồn và kỳ thì trả lại phiên cũ, không thì lấy số liệu mới. */
  open: async ({ sourceType, dateFrom, dateTo }: FinanceReconScope) =>
    (
      await v2HttpClient.post<FinanceReconView>(WEB_SESSIONS, {
        sourceType,
        dateFrom,
        dateTo,
      })
    ).data,
  /** Các phiên của chính người dùng còn ô đã điền, mới nhất trước. */
  list: async () =>
    (await v2HttpClient.get<FinanceReconSession[]>(WEB_SESSIONS)).data,
  get: async (id: string) =>
    (await v2HttpClient.get<FinanceReconView>(`${WEB_SESSIONS}/${id}`)).data,
  saveDraft: async (
    id: string,
    version: number,
    rows: FinanceReconDraftRow[],
  ) =>
    (
      await v2HttpClient.put<{ version: number; savedAt: string }>(
        `${WEB_SESSIONS}/${id}/draft`,
        { version, rows },
      )
    ).data,
  refresh: async (id: string, version: number) =>
    (
      await v2HttpClient.post<FinanceReconView>(
        `${WEB_SESSIONS}/${id}/refresh`,
        { version },
      )
    ).data,
  preview: async (id: string, version: number) =>
    (
      await v2HttpClient.post<FinanceReconApiDiff>(
        `${WEB_SESSIONS}/${id}/preview`,
        { version },
      )
    ).data,
};
