import type { InvoiceItemsState, InvoiceRow } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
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
  if (!missing) return { items: invoice?.items };
  return {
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
