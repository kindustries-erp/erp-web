import {
  InvoiceNetoffList,
  InvoiceShapeDetailDrawer,
  type InvoiceShapeDetailDrawerProps,
} from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  extractV2ApiError,
  isForbiddenError,
} from "@/v2/shared/utils/v2ApiError";
import { useInvoiceNetoffMutations } from "../api/mutations/useInvoiceNetoffMutations";
import { useInvoiceNetoffQuery } from "../api/queries/useInvoiceNetoffQuery";

/** Drawer hóa đơn kèm tab Cấn trừ; không có quyền xem dòng tiền thì ẩn tab. */
export function InvoiceDrawerWithNetoff(
  props: Omit<InvoiceShapeDetailDrawerProps, "netoffContent">,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((state) => state.showToast);
  const netoff = useInvoiceNetoffQuery(props.invoice.id);
  const { reverse } = useInvoiceNetoffMutations();

  const onReverse = async (allocationId: string) => {
    try {
      await reverse.mutateAsync(allocationId);
      showToast({
        title: t("v2.invoices.netoff.reversed"),
        variant: "success",
      });
    } catch (error) {
      const title = t("v2.invoices.netoff.reverseFailed");
      showToast({
        title,
        description: extractV2ApiError(error, title),
        variant: "destructive",
      });
    }
  };

  return (
    <InvoiceShapeDetailDrawer
      {...props}
      netoffContent={
        isForbiddenError(netoff.error) ? undefined : (
          <InvoiceNetoffList
            items={netoff.data?.items ?? []}
            hiddenAmount={netoff.data?.extraData.hiddenAmount}
            loading={netoff.isPending}
            error={
              netoff.error
                ? extractV2ApiError(netoff.error, netoff.error.message)
                : null
            }
            busy={reverse.isPending}
            onReverse={(id) => void onReverse(id)}
          />
        )
      }
    />
  );
}
