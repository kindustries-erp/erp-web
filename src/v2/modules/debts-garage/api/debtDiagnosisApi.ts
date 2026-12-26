import type { DebtDiagnosisAnswer, DebtDiagnosisApi } from "@/v2/core/debts";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const DEBT_DIAGNOSIS_BASE = "/api/v2/debt-diagnosis-garage";

/** API chat "vì sao còn nợ" của garage. Xác nhận chỉ ghi nhận đối chiếu, không đổi công nợ. */
export const debtDiagnosisApi: DebtDiagnosisApi = {
  ask: async (question) => {
    const { data } = await v2HttpClient.post<DebtDiagnosisAnswer>(
      `${DEBT_DIAGNOSIS_BASE}/ask`,
      { question },
    );
    return data;
  },
  confirm: async (input) => {
    await v2HttpClient.post(`${DEBT_DIAGNOSIS_BASE}/confirmations`, input);
  },
  removeConfirmation: async (id) => {
    await v2HttpClient.delete(`${DEBT_DIAGNOSIS_BASE}/confirmations/${id}`);
  },
};
