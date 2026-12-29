import * as React from "react";
import { Eye } from "lucide-react";
import { useGoodsReceiptListController } from "@/v2/core/goods-receipts";
import { useStockVoucherListController } from "@/v2/core/inventory-movements";
import type { StockVoucherRow } from "@/v2/core/inventory-movements";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import {
  useV2HasPermission,
  useV2PermissionChecker,
} from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { garageGoodsReceiptsConfig } from "../purchase-receipts/garageGoodsReceipts.config";
import { getVoucherDetailRequirement } from "../garageStockVoucherDetailPermission";
import {
  GARAGE_ISSUE_TYPE,
  GARAGE_PURCHASE_RECEIPT_TYPE,
  GARAGE_TRANSFER_TYPE,
  inventoryMovementsGarageConfig,
} from "../inventoryMovementsGarage.config";

export interface StockVoucherDetailTarget {
  type: string;
  /** `null` chỉ dùng cho phiếu xuất và phiếu điều chuyển đang tạo mới */
  id: string | null;
}

/**
 * Trạng thái trang Chứng từ kho Garage. Phiếu nhập mua hàng dùng bộ điều khiển đầy đủ của core
 * goods-receipts (drawer sửa, ghi sổ, hủy, xóa, `?fromOrder=`, `?receipt=`); phiếu xuất kho mở drawer
 * tạo, sửa, ghi sổ, hủy của core inventory-movements; phiếu điều chuyển có drawer gửi và nhận riêng; hai loại còn lại chỉ xem.
 */
export function useGarageStockVouchersPage() {
  const receipt = useGoodsReceiptListController(garageGoodsReceiptsConfig);
  const {
    drawer: detail,
    setDrawer: setDetail,
    renderSlots: renderDetailDrawers,
  } = useV2DockedDrawerSlots<StockVoucherDetailTarget>((target) =>
    target.id ? `${target.type}:${target.id}` : null,
  );
  const canCreateIssue = useV2HasPermission({
    collection: V2ErpResource.GARAGE_STOCK_ISSUES,
    action: V2ErpAction.CREATE,
  });
  const canCreateTransfer = useV2HasPermission({
    collection: V2ErpResource.GARAGE_STOCK_TRANSFERS,
    action: V2ErpAction.CREATE,
  });
  const { open: openReceipt } = receipt;
  const hasPermission = useV2PermissionChecker();
  /** Danh sách gộp chỉ cần quyền xem chứng từ; chi tiết từng loại cần đúng quyền của endpoint chi tiết */
  const canOpenDetail = React.useCallback(
    (type: string) => hasPermission(getVoucherDetailRequirement(type)),
    [hasPermission],
  );

  const onOpen = React.useCallback(
    (row: StockVoucherRow) => {
      if (row.type === GARAGE_PURCHASE_RECEIPT_TYPE) {
        openReceipt(row.id, "view");
        return;
      }
      if (canOpenDetail(row.type)) setDetail({ type: row.type, id: row.id });
    },
    [openReceipt, canOpenDetail, setDetail],
  );
  const canOpenRow = React.useCallback(
    (row: StockVoucherRow) =>
      row.type === GARAGE_PURCHASE_RECEIPT_TYPE || canOpenDetail(row.type),
    [canOpenDetail],
  );
  const list = useStockVoucherListController(
    inventoryMovementsGarageConfig,
    onOpen,
    canOpenRow,
  );

  const rowActions = React.useCallback(
    (row: StockVoucherRow): V2RowActionGroup[] => {
      if (row.type === GARAGE_PURCHASE_RECEIPT_TYPE) {
        return receipt.rowActions({
          id: row.id,
          receiptNo: row.voucherNo,
          receiptDate: row.voucherDate,
          status: row.status,
        });
      }
      if (!canOpenDetail(row.type)) return [];
      return [
        {
          groupLabel: list.t("v2.goodsReceipts.actionGroups.lookup", "Tra cứu"),
          items: [
            {
              label: list.t("v2.goodsReceipts.actions.view", "Xem chi tiết"),
              icon: React.createElement(Eye, { className: "h-3.5 w-3.5" }),
              onClick: () => onOpen(row),
            },
          ],
        },
      ];
    },
    [receipt, list, onOpen, canOpenDetail],
  );

  return {
    ...list,
    receipt,
    rowActions,
    detail,
    renderDetailDrawers,
    closeDetail: () => setDetail(null),
    canCreateIssue,
    createIssue: () => setDetail({ type: GARAGE_ISSUE_TYPE, id: null }),
    canCreateTransfer,
    createTransfer: () => setDetail({ type: GARAGE_TRANSFER_TYPE, id: null }),
  };
}

export type GarageStockVouchersPageState = ReturnType<
  typeof useGarageStockVouchersPage
>;
