import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  InvoiceItemLinkApi,
  InvoiceItemLinkScope,
} from "../../domain/invoiceStock";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

export interface UseInvoiceItemLinksQueryParams {
  api: InvoiceItemLinkApi;
  keys: InventoryMovementsKeys;
  query: V2TableQuery;
  scope: InvoiceItemLinkScope;
  onError?: (error: unknown) => void;
}

/** Khóa cache danh sách dòng hóa đơn, nằm dưới `keys.all` để lệnh ghi làm mới cùng sổ kho hóa đơn */
export const invoiceItemLinksKey = (
  keys: InventoryMovementsKeys,
  scope: InvoiceItemLinkScope,
  query: V2TableQuery,
) => [...keys.all, "invoice-links", scope, query] as const;

/** Dòng hóa đơn theo trạng thái ghép mã hàng */
export function useInvoiceItemLinksQuery({
  api,
  keys,
  query,
  scope,
  onError,
}: UseInvoiceItemLinksQueryParams) {
  const result = useQuery({
    queryKey: invoiceItemLinksKey(keys, scope, query),
    queryFn: () => api.listLinks(query, scope),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);
  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    statusCounts: result.data?.statusCounts ?? {},
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}
