import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";

/** Gắn / gỡ hóa đơn của một dòng tiền, báo kết quả và lỗi của API (ví dụ hóa đơn đã hủy). */
export function useCashflowInvoiceActions(voucherId: string) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { link, unlink } = useCashflowManagementMutations();

  const run = React.useCallback(
    async (action: () => Promise<unknown>, done: string) => {
      try {
        await action();
        showToast({ title: t(`v2.cashflowManagement.links.${done}`) });
      } catch (error) {
        showToast({
          title: extractV2ApiError(
            error,
            t("v2.cashflowManagement.links.error"),
          ),
          variant: "destructive",
        });
      }
    },
    [showToast, t],
  );

  return {
    linking: link.isPending,
    unlinking: unlink.isPending,
    link: (invoiceId: string, linkSource: "MANUAL" | "SUGGESTION") =>
      run(
        () =>
          link.mutateAsync({
            id: voucherId,
            invoiceIds: [invoiceId],
            linkSource,
          }),
        "linked",
      ),
    unlink: (invoiceId: string) =>
      run(() => unlink.mutateAsync({ id: voucherId, invoiceId }), "unlinked"),
  };
}
