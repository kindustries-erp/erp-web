import { useMutation, useQueryClient } from "@tanstack/react-query";
import { garageCashflowStatementApi as api } from "../garageCashflowStatementApi";
import {
  GARAGE_CASHFLOW_RELATED_ROOTS,
  GARAGE_CASHFLOW_STATEMENT_ROOTS,
  garageCashflowKeys,
} from "../queries/garageCashflowKeys";

/** Gắn, gỡ dòng sao kê, sổ quỹ. Lỗi cũng làm mới: dòng có thể vừa bị phiếu khác dùng. */
export function useGarageCashflowStatementMutations(voucherId: string) {
  const qc = useQueryClient();
  const onSettled = () => {
    for (const root of [
      garageCashflowKeys.all,
      ...GARAGE_CASHFLOW_RELATED_ROOTS,
      ...GARAGE_CASHFLOW_STATEMENT_ROOTS,
    ])
      void qc.invalidateQueries({ queryKey: [...root] });
  };
  const link = useMutation({
    mutationFn: (managementVoucherId: string) =>
      api.link(voucherId, managementVoucherId),
    onSettled,
  });
  const unlink = useMutation({
    mutationFn: () => api.unlink(voucherId),
    onSettled,
  });
  return { link, unlink };
}
