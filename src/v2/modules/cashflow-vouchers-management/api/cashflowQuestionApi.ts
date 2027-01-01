import type {
  CashflowAnswer,
  CashflowQuestionApi,
} from "@/v2/core/cashflow-vouchers";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASHFLOW_MANAGEMENT_BASE } from "./cashflowManagementApi";

/** Chat hỏi đáp dòng tiền (chỉ đọc). */
export const cashflowQuestionApi: CashflowQuestionApi = {
  ask: async (question) =>
    (
      await v2HttpClient.post<CashflowAnswer>(
        `${CASHFLOW_MANAGEMENT_BASE}/ask`,
        { question },
      )
    ).data,
};
