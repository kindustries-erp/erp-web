import { DrawerSection, V2DrawerRowList, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useStockItemWarehousesQuery } from "../../../api/queries/useStockWarehousesQuery";
import type { InventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import type { StockWarehouseApi } from "../../../domain/stockWarehouse";

const num = (value: number) => value.toLocaleString("vi-VN");

/** Khối "Đang nằm ở kho" trên thẻ kho: số lượng của mã hàng ở từng kho, kèm phần có hóa đơn */
export function StockItemWarehouses({
  api,
  keys,
  itemCode,
}: {
  api: StockWarehouseApi;
  keys: InventoryMovementsKeys;
  itemCode: string;
}) {
  const { t } = useV2Translation();
  const { data, isLoading } = useStockItemWarehousesQuery({
    api,
    keys,
    itemCode,
  });
  if (isLoading) return null;
  const rows = data ?? [];
  return (
    <DrawerSection
      title={t("v2.stockWarehouses.itemSpread.title", "Đang nằm ở kho")}
      count={rows.length}
    >
      {rows.length === 0 ? (
        <V2Text variant="body-sm" className="text-muted-fg">
          {t("v2.stockWarehouses.itemSpread.empty", "Không còn hàng ở kho nào")}
        </V2Text>
      ) : (
        <V2DrawerRowList
          rows={rows.map((row) => ({
            key: row.warehouseId,
            label: row.branchName
              ? `${row.name} · ${row.branchName}`
              : row.name,
            value: `${num(row.qtyOnHand)} (${num(row.qtyWithInvoice)} ${t("v2.stockWarehouses.itemSpread.withInvoice", "có hóa đơn")})`,
          }))}
        />
      )}
    </DrawerSection>
  );
}
