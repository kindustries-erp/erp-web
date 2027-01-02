import { CASHFLOW_SOURCE_RESOURCE } from "@/v2/core/cashflow-vouchers";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction } from "@/v2/shared/types";

export type InvoiceReconcileSource = keyof typeof CASHFLOW_SOURCE_RESOURCE;

/** Nguồn dòng tiền người dùng được xem, ngân hàng trước. */
export function useInvoiceReconcileSources(): InvoiceReconcileSource[] {
  const can = useV2PermissionChecker();
  return (["BANK", "CASH"] as const).filter((source) =>
    can({
      collection: CASHFLOW_SOURCE_RESOURCE[source],
      action: V2ErpAction.READ,
    }),
  );
}
