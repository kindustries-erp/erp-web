import { V2Button } from "@/v2/shared/components";
import type { InventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import type { StockWarehouse } from "../../../domain/stockWarehouse";
import type { StockWarehouseModuleConfig } from "../../../inventoryMovements.config.type";
import { StockWarehouseSelect } from "../../molecules/stock-warehouse-select";

/** Ô kho xuất của phiếu xuất; để trống thì hệ thống lấy kho xưởng rồi kho chính */
export function StockIssueWarehouseField({
  warehouses,
  keys,
  t,
  onRequestChange,
  ...field
}: {
  warehouses: StockWarehouseModuleConfig;
  keys: InventoryMovementsKeys;
  t: (key: string, fallback?: string) => string;
  value: string;
  viewing: boolean;
  disabled?: boolean;
  /** Phiếu dịch vụ chỉ lấy hàng ở kho của chi nhánh phiếu */
  branchId?: string | null;
  onChange: (warehouse: StockWarehouse | null) => void;
  /** Có thì chế độ xem kèm nút Đổi kho (phiếu dịch vụ) */
  onRequestChange?: () => void;
}) {
  const select = (
    <StockWarehouseSelect
      {...field}
      api={warehouses.api}
      keys={keys}
      clearable
      label={t("v2.stockWarehouses.picking", "Kho xuất")}
      placeholder={t(
        "v2.stockWarehouses.pickingDefault",
        "Tự lấy kho xưởng, thiếu thì kho chính",
      )}
    />
  );
  if (!field.viewing || !onRequestChange) return select;
  return (
    <div className="flex items-center justify-end gap-2">
      {select}
      <V2Button size="sm" variant="outline" onClick={onRequestChange}>
        {t("v2.stockWarehouses.actions.change", "Đổi kho")}
      </V2Button>
    </div>
  );
}
