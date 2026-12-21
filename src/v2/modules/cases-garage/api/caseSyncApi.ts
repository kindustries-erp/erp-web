import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { GarageCaseRecordMutationResult } from "@/v2/core/cases-garage";
import type {
  CaseSyncState,
  StartCaseSyncPayload,
} from "../domain/caseQuery.type";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

/** @deprecated KGara đã ngừng (2026-12-20, KINDU-5634): giữ lại, không còn nút nào mở. */
export const caseSyncApi = {
  /** Chạy nền cho mọi chi nhánh; 409 khi đang có lượt khác. */
  startAll: async (payload: StartCaseSyncPayload): Promise<CaseSyncState> => {
    const { data } = await v2HttpClient.post<CaseSyncState>(
      `${BASE}/sync`,
      payload,
    );
    return data;
  },

  status: async (): Promise<CaseSyncState> => {
    const { data } = await v2HttpClient.get<CaseSyncState>(
      `${BASE}/sync/status`,
    );
    return data;
  },

  /** Tải lại một phiếu từ KGara. */
  syncCase: async (
    id: string,
    branchId?: string,
  ): Promise<GarageCaseRecordMutationResult> => {
    const { data } = await v2HttpClient.post<GarageCaseRecordMutationResult>(
      `${BASE}/${id}/sync`,
      {},
      branchHeaders(branchId),
    );
    return data;
  },
};
