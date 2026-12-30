import type { DebtDiagnosisAnswer, DebtDiagnosisApi } from "@/v2/core/debts";
import type {
  GarageCashflowCreatePayload,
  GarageCashflowRow,
} from "@/v2/modules/cashflow-vouchers-garage";
import { flowRequest, type FlowResult } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const DEBT_DIAGNOSIS_BASE = "/api/v2/debt-diagnosis-garage";

/** API chat "vì sao còn nợ" của garage. Xác nhận chỉ ghi nhận đối chiếu, không đổi công nợ. */
export const debtDiagnosisApi: DebtDiagnosisApi = {
  ask: async (question, caseId) => {
    const { data } = await v2HttpClient.post<DebtDiagnosisAnswer>(
      `${DEBT_DIAGNOSIS_BASE}/ask`,
      { question, caseId },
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

/** Trường server lấy theo dòng sao kê và phiếu dịch vụ; `payerType` đổi thành `party`. */
const DERIVED_FIELDS: ReadonlySet<string> = new Set<
  keyof GarageCashflowCreatePayload
>([
  "voucherType",
  "amount",
  "transDate",
  "paymentMethod",
  "licensePlate",
  "payerType",
]);

/** Lập phiếu thu từ dòng sao kê: server ghi phiếu, trừ nợ và gắn sao kê trong một lần. */
export const createDebtDiagnosisReceipt = (
  managementId: string,
  payload: GarageCashflowCreatePayload,
): Promise<FlowResult<GarageCashflowRow>> =>
  flowRequest<GarageCashflowRow>({
    url: `${DEBT_DIAGNOSIS_BASE}/receipts`,
    body: {
      ...Object.fromEntries(
        Object.entries(payload).filter(([key]) => !DERIVED_FIELDS.has(key)),
      ),
      managementId,
      party: payload.payerType === "BH" ? "INSURER" : "CUSTOMER",
    },
  });
