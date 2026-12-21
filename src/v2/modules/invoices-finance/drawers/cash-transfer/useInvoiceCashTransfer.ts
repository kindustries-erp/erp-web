import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NetoffAllocationItem } from "@/v2/core/netoff";
import { hasFlowErrors } from "@/v2/shared/api/flowResult";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { invoiceNetoffApi as api } from "../../api/invoiceNetoffApi";
import { invalidateInvoiceCash } from "../../api/mutations/invalidateInvoiceCash";
import { planCashTransfer } from "./invoiceCashTransfer.rule";

/**
 * Chuyển tiền từ hóa đơn bị thay thế sang hóa đơn thay thế: gỡ khoản cũ và cấn khoản mới trong một lệnh.
 * Server chạy thử trước, có lỗi thì không cho chuyển.
 */
export function useInvoiceCashTransfer(
  replacementId: string,
  items: NetoffAllocationItem[],
  onDone: () => void,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const queryClient = useQueryClient();
  const target = useQuery({
    queryKey: ["invoices-finance", "netoff", replacementId],
    queryFn: () => api.detail(replacementId),
    retry: false,
  });
  const source = target.data?.source;
  const plan = planCashTransfer(items, source?.remaining ?? 0);
  const command = {
    invoiceId: replacementId,
    lines: plan.lines,
    reversalIds: plan.reversalIds,
  };
  const possible =
    Boolean(source) && !source?.blockedReason && plan.lines.length > 0;
  const check = useQuery({
    queryKey: ["invoices-finance", "netoff-transfer", command],
    queryFn: () => api.preview(command),
    enabled: possible,
    retry: false,
    gcTime: 0,
  });
  const transfer = useMutation({
    mutationFn: () => api.allocate(command),
    onSuccess: () => {
      showToast({
        title: t("v2.invoices.netoff.transferDone"),
        variant: "success",
      });
      onDone();
    },
    onError: (error) => {
      const title = t("v2.invoices.netoff.transferFailed");
      showToast({
        title,
        description: extractV2ApiError(error, title),
        variant: "destructive",
      });
    },
    onSettled: () => invalidateInvoiceCash(queryClient),
  });

  return {
    plan,
    loading: target.isPending,
    error: target.error ?? check.error,
    /** Hóa đơn thay thế không nhận được tiền: bị chặn hoặc đã đủ */
    blockedReason: source?.blockedReason ?? null,
    full: Boolean(source) && !source?.blockedReason && !plan.lines.length,
    issues: check.data?.issues ?? [],
    busy: transfer.isPending,
    canSubmit:
      possible &&
      check.isSuccess &&
      !hasFlowErrors(check.data.issues) &&
      !transfer.isPending,
    submit: () => transfer.mutate(),
  };
}
