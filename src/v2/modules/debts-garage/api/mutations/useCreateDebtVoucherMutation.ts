import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { GarageCaseVoucherPayload } from "@/v2/core/cases-garage";
import {
  debtsGarageVoucherApi,
  type DebtVoucherCreated,
} from "../debtsGarageVoucherApi";
import { debtsGarageKeys } from "../queries/debtsGarageKeys";

interface Callbacks {
  onCreated?: (voucher: DebtVoucherCreated) => void;
  onError?: (error: unknown) => void;
}

/** Tạo phiếu cho một vụ việc; xong thì tải lại toàn bộ số liệu công nợ của trang. */
export function useCreateDebtVoucherMutation(
  caseId: string,
  { onCreated, onError }: Callbacks = {},
) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: GarageCaseVoucherPayload) =>
      debtsGarageVoucherApi.create({ ...payload, caseId }),
    onSuccess: (voucher) => onCreated?.(voucher),
    onError: (error) => onError?.(error),
    onSettled: () =>
      client.invalidateQueries({ queryKey: debtsGarageKeys.all }),
  });
  return { create: mutation.mutate, isSaving: mutation.isPending };
}
