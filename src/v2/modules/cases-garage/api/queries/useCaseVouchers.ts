import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FlowBalance, FlowIssue } from "@/v2/shared/api/flowResult";
import type {
  CaseVoucherRow,
  CreateCaseVoucherPayload,
} from "../../domain/caseVoucher.type";
import { caseVouchersApi } from "../caseVouchersApi";
import { casesKeys } from "./casesKeys";
import { invalidateCaseData } from "./invalidateCaseData";

/** Phiếu thu chi của một phiếu dịch vụ; khóa nằm dưới phiếu nên tải lại cùng phiếu. */
export const useCaseVouchersQuery = (caseId: string, enabled = true) =>
  useQuery({
    queryKey: casesKeys.detailResource(caseId, "vouchers"),
    queryFn: () => caseVouchersApi.listByCase(caseId),
    enabled: enabled && Boolean(caseId),
    staleTime: 30_000,
  });

interface CreateCallbacks {
  onCreated?: (
    voucher: CaseVoucherRow,
    balances: FlowBalance[],
    issues: FlowIssue[],
  ) => void;
  onError?: (error: unknown) => void;
}

/**
 * Tạo phiếu thu chi gắn với phiếu dịch vụ. Backend ghi phiếu, phân bổ công nợ và mirror sang V1
 * trong một transaction, nên sau khi ghi tải lại cả phiếu (tài chính, chứng từ, sơ đồ) và dashboard.
 */
export function useCreateCaseVoucherMutation(
  caseId: string,
  { onCreated, onError }: CreateCallbacks = {},
) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: Omit<CreateCaseVoucherPayload, "caseId">) =>
      caseVouchersApi.create({ ...payload, caseId }),
    onSuccess: ({ data, balances, issues }) =>
      onCreated?.(data, balances, issues),
    onError: (error) => onError?.(error),
    onSettled: () => invalidateCaseData(client),
  });
  return { create: mutation.mutate, isSaving: mutation.isPending };
}
