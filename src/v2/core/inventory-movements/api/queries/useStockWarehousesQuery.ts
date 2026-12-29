import { useQuery } from "@tanstack/react-query";
import type { StockWarehouseApi } from "../../domain/stockWarehouse";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

interface Params {
  api?: StockWarehouseApi;
  keys: InventoryMovementsKeys;
}

/** Danh mục kho của mọi chi nhánh; khóa nằm dưới `keys.all` nên ghi sổ xong số tồn của kho tự làm mới */
export function useStockWarehousesQuery({ api, keys }: Params) {
  return useQuery({
    queryKey: keys.warehouses(),
    queryFn: () => api!.list(),
    enabled: Boolean(api),
    staleTime: 60_000,
  });
}

/** Một mã hàng đang nằm ở những kho nào */
export function useStockItemWarehousesQuery({
  api,
  keys,
  itemCode,
}: Params & { itemCode: string }) {
  return useQuery({
    queryKey: keys.itemWarehouses(itemCode),
    queryFn: () => api!.ofItem(itemCode),
    enabled: Boolean(api && itemCode),
    staleTime: 30_000,
  });
}
