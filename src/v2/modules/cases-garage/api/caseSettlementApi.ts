import type {
  GarageCaseSettlementState,
  GarageReleaseRequest,
  GarageSettlementResult,
  GarageSettlementStatements,
  GarageSettleRequest,
} from "@/v2/core/cases-garage";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { compactParams } from "./garageRequest";

const BASE = "/api/v2/case-settlement-process-garage";

export interface SettlementStatementQuery {
  search: string;
  page: number;
  pageSize: number;
  /** Phiếu đã có cần gắn sao kê; bỏ trống khi lập phiếu mới. */
  voucherId?: string;
}

/**
 * Thanh toán theo khoản của phiếu dịch vụ: tiền, sao kê, hóa đơn ghi trong một lệnh. `dryRun` là chạy thử,
 * lỗi nghiệp vụ nằm trong `issues` của kết quả.
 */
export const caseSettlementApi = {
  byCase: async (caseId: string): Promise<GarageCaseSettlementState> =>
    (await v2HttpClient.get(`${BASE}/cases/${caseId}`)).data,

  statements: async (
    debtId: string,
    query: SettlementStatementQuery,
  ): Promise<GarageSettlementStatements> =>
    (
      await v2HttpClient.get(`${BASE}/debts/${debtId}/statement-candidates`, {
        params: compactParams({ ...query, search: query.search.trim() }),
      })
    ).data,

  settle: (request: GarageSettleRequest, dryRun = false) =>
    flowRequest<GarageSettlementResult>({
      url: `${BASE}/settle`,
      body: { ...request, dryRun },
    }),

  release: (request: GarageReleaseRequest, dryRun = false) =>
    flowRequest<GarageSettlementResult>({
      url: `${BASE}/release`,
      body: { ...request, dryRun },
    }),
};
