import {
  StockIssueDrawer,
  StockTransferDrawer,
  StockVoucherDetailDrawer,
} from "@/v2/core/inventory-movements";
import {
  GARAGE_ISSUE_TYPE,
  GARAGE_TRANSFER_TYPE,
  garageStockIssueConfig,
  garageStockTransferConfig,
  inventoryMovementsGarageConfig,
} from "../inventoryMovementsGarage.config";
import type { StockVoucherDetailTarget } from "./GarageStockVouchersPage.hook";

/** Drawer của một chứng từ kho theo loại: phiếu xuất, phiếu điều chuyển, hoặc phiếu chỉ xem */
export function GarageStockVoucherDrawer({
  target,
  onClose,
  onCreated,
}: {
  target: StockVoucherDetailTarget;
  onClose: () => void;
  onCreated: (target: StockVoucherDetailTarget) => void;
}) {
  const { type, id } = target;
  if (type === GARAGE_TRANSFER_TYPE)
    return (
      <StockTransferDrawer
        config={garageStockTransferConfig}
        id={id}
        onClose={onClose}
        onCreated={(created) => onCreated({ type, id: created })}
      />
    );
  if (type === GARAGE_ISSUE_TYPE || !id)
    return (
      <StockIssueDrawer
        config={garageStockIssueConfig}
        id={id}
        onClose={onClose}
        onCreated={(created) =>
          onCreated({ type: GARAGE_ISSUE_TYPE, id: created })
        }
      />
    );
  return (
    <StockVoucherDetailDrawer
      config={inventoryMovementsGarageConfig}
      type={type}
      id={id}
      onClose={onClose}
    />
  );
}
