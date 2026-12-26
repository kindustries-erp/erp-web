import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FlowResult } from "@/v2/shared/api/flowResult";
import type {
  GarageCashflowCreatePayload,
  GarageCashflowRow,
  GarageCashflowUpdatePayload,
} from "../dtos/garageCashflow.dto";
import { garageCashflowApi as api } from "../garageCashflowApi";
import {
  GARAGE_CASHFLOW_RELATED_ROOTS,
  GARAGE_CASHFLOW_STATEMENT_ROOTS,
  garageCashflowKeys,
} from "../queries/garageCashflowKeys";

/**
 * Tạo, sửa, duyệt, xác nhận đã thu chi, hủy. Xong thì làm mới thu chi, công nợ và phiếu dịch vụ.
 * `createWith` thay lệnh tạo phiếu thường (vd. tạo phiếu thu kèm gắn dòng sao kê).
 */
export function useGarageCashflowMutations(
  createWith?: (
    payload: GarageCashflowCreatePayload,
  ) => Promise<FlowResult<GarageCashflowRow>>,
) {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: garageCashflowKeys.all });
    for (const root of GARAGE_CASHFLOW_RELATED_ROOTS) {
      void qc.invalidateQueries({ queryKey: [...root] });
    }
  };

  const create = useMutation({
    mutationFn: (payload: GarageCashflowCreatePayload) =>
      (createWith ?? api.create)(payload),
    onSuccess: () => {
      invalidate();
      if (!createWith) return;
      for (const root of GARAGE_CASHFLOW_STATEMENT_ROOTS) {
        void qc.invalidateQueries({ queryKey: [...root] });
      }
    },
  });
  const update = useMutation({
    mutationFn: (v: { id: string; payload: GarageCashflowUpdatePayload }) =>
      api.update(v.id, v.payload),
    onSuccess: invalidate,
  });
  const changeStatus = useMutation({
    mutationFn: (v: { id: string; status: "APPROVED" | "PAID" }) =>
      api.changeStatus(v.id, v.status),
    onSuccess: invalidate,
  });
  const cancel = useMutation({
    mutationFn: (id: string) => api.cancel(id),
    onSuccess: invalidate,
  });

  return { create, update, changeStatus, cancel };
}
