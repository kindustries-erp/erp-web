import type { V2PermissionRequirement } from "@/v2/shared/hooks/useV2HasPermission";
import { getGarageStockVoucherDetailRequirement } from "@/v2/shared/utils/garageStockVoucherPermission";
import { GARAGE_PURCHASE_RECEIPT_TYPE } from "./inventoryMovementsGarage.config";

/** Quyền cần có để mở chi tiết; `undefined` nghĩa là không thêm yêu cầu (phiếu mua hàng, loại lạ) */
export function getVoucherDetailRequirement(
  type: string,
): V2PermissionRequirement | undefined {
  if (type === GARAGE_PURCHASE_RECEIPT_TYPE) return undefined;
  return getGarageStockVoucherDetailRequirement(type);
}
