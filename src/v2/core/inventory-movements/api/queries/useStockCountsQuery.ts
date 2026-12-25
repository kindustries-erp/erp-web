import { useQuery } from "@tanstack/react-query";
import type { V2StatsResponse } from "@/v2/shared/types";
import type { InventoryMovementsApi } from "../inventoryMovementsApi.type";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

interface UseStockCountsQueryParams {
  api: InventoryMovementsApi;
  keys: InventoryMovementsKeys;
}

/**
 * Số liệu tab chứng từ (`GET stats`). Không phụ thuộc tab đang mở nên mọi tab có số.
 * Khóa nằm dưới `keys.all`: ghi sổ hoặc hủy phiếu làm mới cùng danh sách.
 */
export function useStockVoucherStatsQuery({
  api,
  keys,
}: UseStockCountsQueryParams): V2StatsResponse | undefined {
  return useQuery({
    queryKey: keys.counts("vouchers"),
    queryFn: () => api.getVoucherStats(),
    staleTime: 30_000,
  }).data;
}

/** Tổng quan tồn kho toàn bộ, hoặc của một kho: số mã từng tab, tổng tồn và trị giá (`GET stats`). */
export function useStockBalancesOverviewQuery({
  api,
  keys,
  warehouseId,
}: UseStockCountsQueryParams & { warehouseId?: string }): {
  tabCounts: Record<string, number>;
  totalQty?: number;
  totalValue?: number;
} {
  const { data } = useQuery({
    queryKey: keys.counts("balances", warehouseId),
    queryFn: () => api.getBalanceStats(warehouseId),
    staleTime: 30_000,
  });
  return {
    tabCounts: data?.groups.stockState ?? {},
    totalQty: data?.metrics.qtyOnHand,
    totalValue: data?.metrics.inventoryValue,
  };
}
