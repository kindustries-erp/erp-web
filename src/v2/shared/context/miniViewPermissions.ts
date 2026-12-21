import { useAuthStore } from "@/modules/auth/domain/authStore";
import type { MiniViewDocType } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { getGarageStockVoucherDetailRequirement } from "@/v2/shared/utils/garageStockVoucherPermission";
import {
  hasV2Permission,
  type V2PermissionRequirement,
} from "@/v2/shared/utils/v2PermissionCheck";

const MINI_VIEW_RESOURCE_MAP: Partial<Record<MiniViewDocType, V2ErpResource>> =
  {
    garage_case: V2ErpResource.GARAGE,
    invoice: V2ErpResource.INVOICES,
    cashflow_voucher: V2ErpResource.GARAGE_CASHFLOW,
    procurement_request: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    procurement_order: V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
    garage_stock_voucher: V2ErpResource.GARAGE_STOCK_VOUCHERS,
    purchase_order: V2ErpResource.PURCHASE_ORDERS,
    sales_order: V2ErpResource.SALES_ORDERS,
  };

export function getMiniViewPermissionRequirement(
  docType: MiniViewDocType,
  action: V2ErpAction = V2ErpAction.READ,
): V2PermissionRequirement | undefined {
  if (docType === "cashflow_management") {
    return [
      { collection: V2ErpResource.BANK_STATEMENTS, action },
      { collection: V2ErpResource.CASH_STATEMENTS, action },
    ];
  }
  const collection = MINI_VIEW_RESOURCE_MAP[docType];
  if (!collection) return undefined;
  return { collection, action };
}

export function canReadMiniViewDoc(docType: MiniViewDocType): boolean {
  const permissions = useAuthStore.getState().effectivePermissions ?? [];
  return hasV2Permission(
    permissions,
    getMiniViewPermissionRequirement(docType, V2ErpAction.READ),
  );
}

/**
 * Quyền mở drawer toàn cục: ngoài quyền theo loại chứng từ, chứng từ kho Garage còn cần quyền xem
 * chi tiết của đúng loại phiếu (`tabKey`), vì API chi tiết tách resource theo loại.
 */
export function canOpenMiniViewDoc(
  docType: MiniViewDocType,
  tabKey?: string,
): boolean {
  if (!canReadMiniViewDoc(docType)) return false;
  if (docType !== "garage_stock_voucher") return true;
  const permissions = useAuthStore.getState().effectivePermissions ?? [];
  return hasV2Permission(
    permissions,
    getGarageStockVoucherDetailRequirement(tabKey),
  );
}

export function canUpdateMiniViewDoc(docType: MiniViewDocType): boolean {
  const permissions = useAuthStore.getState().effectivePermissions ?? [];
  return hasV2Permission(
    permissions,
    getMiniViewPermissionRequirement(docType, V2ErpAction.UPDATE),
  );
}

export function useCanReadMiniViewDoc(docType: MiniViewDocType): boolean {
  const permissions = useAuthStore((s) => s.effectivePermissions) ?? [];
  return hasV2Permission(
    permissions,
    getMiniViewPermissionRequirement(docType, V2ErpAction.READ),
  );
}

export function useCanUpdateMiniViewDoc(docType: MiniViewDocType): boolean {
  const permissions = useAuthStore((s) => s.effectivePermissions) ?? [];
  return hasV2Permission(
    permissions,
    getMiniViewPermissionRequirement(docType, V2ErpAction.UPDATE),
  );
}
