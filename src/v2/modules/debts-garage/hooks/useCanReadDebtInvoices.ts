import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { restrictedV2BranchIds } from "@/v2/shared/utils/v2PageBranchScope";

/**
 * Có hiện cột Hóa đơn không, khớp API: cần `INVOICES:READ` không giới hạn chi nhánh, vì danh sách công nợ
 * garage không khóa chi nhánh nên người bị giới hạn sẽ nhận số trống và bị từ chối khi lọc.
 */
export function useCanReadDebtInvoices(): boolean {
  const canRead = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.READ,
  });
  const permissions = useAuthStore((s) => s.effectivePermissions);
  return (
    canRead &&
    restrictedV2BranchIds(permissions ?? [], V2ErpResource.INVOICES).length ===
      0
  );
}
