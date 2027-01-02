import * as React from "react";
import { useV2BranchRestriction } from "@/v2/shared/hooks/useV2BranchRestriction";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { CASHFLOW_SOURCE_RESOURCE } from "../domain/value-objects/cashflowSourceResource";

/**
 * Hàm kiểm tra được mở trang đối soát của một nguồn tiền không: xem được nguồn tiền và hóa đơn, không bị giới hạn chi
 * nhánh (đối soát cần đủ mọi chi nhánh).
 */
export function useFinanceReconciliationAccess() {
  const can = useV2PermissionChecker();
  const isRestricted = useV2BranchRestriction();
  return React.useCallback(
    (source: keyof typeof CASHFLOW_SOURCE_RESOURCE) =>
      [CASHFLOW_SOURCE_RESOURCE[source], V2ErpResource.INVOICES].every(
        (collection) =>
          can({ collection, action: V2ErpAction.READ }) &&
          !isRestricted(collection),
      ),
    [can, isRestricted],
  );
}
