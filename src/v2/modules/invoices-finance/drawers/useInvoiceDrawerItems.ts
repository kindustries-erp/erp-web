import type { InvoiceItemsState, InvoiceRow } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useAdjustedLinesQuery } from "../api/queries/useInvoiceAdjustmentQueries";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";

/**
 * Dòng hàng cho drawer. Hóa đơn mở từ danh sách không kèm `items` nên phải tải chi tiết;
 * trả riêng thay vì ghép vào `invoice` để không làm mới form đang sửa.
 */
export function useInvoiceDrawerItems(
  invoice: InvoiceRow | undefined,
): InvoiceItemsState {
  const { t } = useV2Translation();
  const missing = Boolean(invoice) && invoice?.items === undefined;
  const detail = useInvoiceDetailQuery(missing ? invoice?.id : undefined);
  const isAdjusted = (invoice?.adjustmentCount ?? 0) > 0;
  const adjusted = useAdjustedLinesQuery(invoice?.id ?? "", isAdjusted);
  // Vừa bỏ ghép thì cache vẫn còn dòng cũ, không được hiện lại.
  const adjustment = {
    adjusted: isAdjusted ? adjusted.data : undefined,
    adjustedError:
      isAdjusted && adjusted.error
        ? extractV2ApiError(
            adjusted.error,
            t("v2.invoices.items.adjusted.loadFailed"),
          )
        : null,
  };
  if (!missing) return { items: invoice?.items, ...adjustment };
  return {
    ...adjustment,
    items: detail.data?.items,
    loading: detail.isPending,
    error: detail.error
      ? extractV2ApiError(
          detail.error,
          t("v2.invoices.items.loadFailed", "Không tải được dòng hàng"),
        )
      : null,
    onRetry: () => void detail.refetch(),
  };
}
