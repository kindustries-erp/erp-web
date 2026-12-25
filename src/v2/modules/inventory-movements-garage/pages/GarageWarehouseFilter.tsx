import { StockWarehouseSelect } from "@/v2/core/inventory-movements";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { garageStockTransferConfig as config } from "../inventoryMovementsGarage.config";

/** Ô lọc tồn theo kho trên thanh công cụ; gồm cả kho hàng đang chuyển */
export function GarageWarehouseFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (warehouseId: string) => void;
}) {
  const { t } = useV2Translation();
  return (
    <StockWarehouseSelect
      api={config.warehouses.api}
      keys={config.keys}
      includeAll
      clearable
      className="h-8 w-56"
      value={value}
      label={t("v2.stockWarehouses.warehouse", "Kho")}
      placeholder={t("v2.stockWarehouses.all", "Tất cả kho")}
      onChange={(row) => onChange(row?.id ?? "")}
    />
  );
}
