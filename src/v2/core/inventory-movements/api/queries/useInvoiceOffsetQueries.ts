import { useQuery } from "@tanstack/react-query";
import type { InvoiceItemLinkApi } from "../../domain/invoiceStock";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

/** Dòng phiếu nhập không hóa đơn có thể bù cho một dòng hóa đơn thay thế, theo mã hàng thực */
export function useInvoiceOffsetCandidatesQuery(params: {
  api?: InvoiceItemLinkApi;
  keys?: InventoryMovementsKeys;
  invoiceItemId?: string;
  itemCode: string;
  enabled: boolean;
}) {
  const { api, keys, invoiceItemId, itemCode, enabled } = params;
  return useQuery({
    queryKey: [
      ...(keys?.all ?? []),
      "invoice-offset-candidates",
      invoiceItemId,
      itemCode,
    ],
    queryFn: () => api!.offsetCandidates!(invoiceItemId!, itemCode),
    enabled: Boolean(
      enabled && api?.offsetCandidates && invoiceItemId && itemCode,
    ),
    staleTime: 10_000,
  });
}

/** Các món chỉ có trên hóa đơn, nạp khi modal ghép đang mở */
export function useInvoiceOnlyItemsQuery(params: {
  api?: InvoiceItemLinkApi;
  keys?: InventoryMovementsKeys;
  enabled: boolean;
}) {
  const { api, keys, enabled } = params;
  return useQuery({
    queryKey: [...(keys?.all ?? []), "invoice-only-items"],
    queryFn: () => api!.invoiceOnlyItems!(),
    enabled: Boolean(enabled && api?.invoiceOnlyItems),
    staleTime: 10_000,
  });
}
