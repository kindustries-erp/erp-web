import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { InvoiceMatchPair } from "@/v2/core/invoices";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { invoiceAdjustmentMatchApi as api } from "../invoiceAdjustmentMatchApi";
import { invalidateInvoiceCash } from "./invalidateInvoiceCash";

const K = "v2.invoices.adjustmentMatch";

/** Ghép và bỏ ghép hóa đơn điều chỉnh: báo kết quả, làm mới hóa đơn và công nợ. Trả `false` khi lỗi. */
export function useInvoiceAdjustmentMutations() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const queryClient = useQueryClient();
  const onSettled = () => invalidateInvoiceCash(queryClient);
  const match = useMutation({ mutationFn: api.match, onSettled });
  const cancel = useMutation({
    mutationFn: (input: { matchId: string; reason: string }) =>
      api.cancel(input.matchId, input.reason),
    onSettled,
  });

  const run = async (
    action: () => Promise<unknown>,
    done: string,
    failed: string,
  ): Promise<boolean> => {
    try {
      await action();
      showToast({ title: done, variant: "success" });
      return true;
    } catch (error) {
      showToast({
        title: failed,
        description: extractV2ApiError(error, failed),
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    matching: match.isPending,
    cancelling: cancel.isPending,
    matchPairs: (pairs: InvoiceMatchPair[]) =>
      run(
        () => match.mutateAsync(pairs),
        t(`${K}.done`, { count: pairs.length }),
        t(`${K}.failed`),
      ),
    cancelMatch: (matchId: string, reason: string) =>
      run(
        () => cancel.mutateAsync({ matchId, reason }),
        t(`${K}.cancelled`),
        t(`${K}.cancelFailed`),
      ),
  };
}
