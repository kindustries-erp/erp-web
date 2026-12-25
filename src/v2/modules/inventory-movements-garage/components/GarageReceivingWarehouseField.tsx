import type { GoodsReceiptWarehouseFieldProps } from "@/v2/core/goods-receipts";
import {
  StockWarehouseSelect,
  createInventoryMovementsKeys,
} from "@/v2/core/inventory-movements";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { garageWarehouseApi } from "../api/garageWarehouseApi";

const keys = createInventoryMovementsKeys(["v2-garage-stock"]);

/** Ô kho nhập trên phiếu nhập mua; để trống thì hàng vào kho mặc định của chi nhánh */
export function GarageReceivingWarehouseField({
  value,
  branchId,
  viewing,
  onChange,
}: GoodsReceiptWarehouseFieldProps) {
  const { t } = useV2Translation();
  return (
    <StockWarehouseSelect
      api={garageWarehouseApi}
      keys={keys}
      value={value}
      branchId={branchId}
      viewing={viewing}
      // Chưa biết chi nhánh (chưa chọn đơn mua) thì chưa chọn được kho
      disabled={!branchId}
      clearable
      label={t("v2.goodsReceipts.columns.warehouse", "Kho nhập")}
      placeholder={t(
        "v2.stockWarehouses.receivingDefault",
        "Kho chính của chi nhánh",
      )}
      onChange={(row) => onChange(row?.id ?? "")}
    />
  );
}
