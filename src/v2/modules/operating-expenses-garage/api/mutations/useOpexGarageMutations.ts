import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  OperatingExpenseFormValue,
  OpexRecurrenceScope,
} from "@/v2/core/operating-expenses";
import { operatingExpensesGarageApi as api } from "../operatingExpensesGarageApi";
import { opexGarageKeys } from "../queries/opexGarageKeys";

/** Tạo, sửa, áp lặp tháng, xóa mềm; xong thì làm mới danh sách và chi tiết. */
export function useOpexGarageMutations() {
  const qc = useQueryClient();
  const invalidate = (id?: string) => {
    void qc.invalidateQueries({ queryKey: opexGarageKeys.lists() });
    if (id) void qc.invalidateQueries({ queryKey: opexGarageKeys.detail(id) });
  };

  const create = useMutation({
    mutationFn: (form: OperatingExpenseFormValue) => api.create(form),
    onSuccess: () => invalidate(),
  });
  const update = useMutation({
    mutationFn: (v: { id: string; form: OperatingExpenseFormValue }) =>
      api.update(v.id, v.form),
    onSuccess: (_d, v) => invalidate(v.id),
  });
  const applyRecurring = useMutation({
    mutationFn: (v: {
      id: string;
      scope: OpexRecurrenceScope;
      form: OperatingExpenseFormValue;
    }) => api.applyRecurring(v.id, v.scope, v.form),
    onSuccess: (_d, v) => invalidate(v.id),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: (_d, id) => invalidate(id),
  });

  return { create, update, applyRecurring, remove };
}
