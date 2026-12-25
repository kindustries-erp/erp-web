import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2SinglePermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

/**
 * Quyền xem chi tiết theo loại chứng từ kho Garage, khớp quyền API của từng endpoint chi tiết
 * (`inventory-movements-garage-receipts` / `-issues` / `-adjustments` / `-transfers`).
 * Phiếu nhập mua hàng (`PURCHASE_RECEIPT`) dùng quyền `garage_goods_receipts` của core goods-receipts, không có ở đây.
 */
const DETAIL_RESOURCE_BY_TYPE: Record<string, V2ErpResource> = {
  OTHER_RECEIPT: V2ErpResource.GARAGE_STOCK_RECEIPTS,
  ISSUE: V2ErpResource.GARAGE_STOCK_ISSUES,
  ADJUSTMENT: V2ErpResource.GARAGE_STOCK_ADJUSTMENTS,
  TRANSFER: V2ErpResource.GARAGE_STOCK_TRANSFERS,
};

/** Quyền cần thêm để mở chi tiết; `undefined` khi loại đó không có yêu cầu riêng */
export function getGarageStockVoucherDetailRequirement(
  type: string | undefined,
): V2SinglePermissionRequirement | undefined {
  const collection = type ? DETAIL_RESOURCE_BY_TYPE[type] : undefined;
  return collection ? { collection, action: V2ErpAction.READ } : undefined;
}
