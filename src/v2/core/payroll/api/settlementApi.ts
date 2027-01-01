import type { SheetKey } from "@/v2/core/attendance";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  MyPayslips,
  PayMatchItem,
  PayrollPayments,
  PayrollSlip,
} from "../domain/settlement.types";

const BASE = "/api/v2/payroll-finance";
const MINE = "/api/v2/my-payslips";

export interface AnswerInput {
  id: string;
  agree: boolean;
  reason?: string;
  /** Lần gửi đang xem, để không trả lời nhầm phiếu vừa được gửi lại. */
  sentAt: string;
}

export const settlementApi = {
  slips: async (sheet: SheetKey) =>
    (await v2HttpClient.get<PayrollSlip[]>(`${BASE}/slips`, { params: sheet }))
      .data,
  /** Không có `employeeIds` thì gửi mọi phiếu chưa gửi hoặc đã đổi số. */
  sendSlips: async (
    sheet: SheetKey,
    input: { employeeIds?: string[]; reply?: string | null } = {},
  ) =>
    (
      await v2HttpClient.post<{ sent: number }>(`${BASE}/slips/send`, {
        ...sheet,
        ...input,
      })
    ).data,
  confirmOnPaper: async (sheet: SheetKey, employeeId: string) =>
    (await v2HttpClient.post(`${BASE}/slips/paper`, { ...sheet, employeeId }))
      .data,
  payments: async (sheet: SheetKey, all: boolean) =>
    (
      await v2HttpClient.get<PayrollPayments>(`${BASE}/payments`, {
        params: { ...sheet, all },
      })
    ).data,
  match: async (sheet: SheetKey, voucherId: string, items: PayMatchItem[]) =>
    (
      await v2HttpClient.post(`${BASE}/payments`, {
        ...sheet,
        voucherId,
        items,
      })
    ).data,
  unmatch: async (id: string) =>
    (await v2HttpClient.delete(`${BASE}/payments/${id}`)).data,
  mine: async () => (await v2HttpClient.get<MyPayslips>(MINE)).data,
  answer: async ({ id, ...body }: AnswerInput) =>
    (await v2HttpClient.post(`${MINE}/${id}/answer`, body)).data,
};
