import * as React from "react";
import { FileCheck2 } from "lucide-react";
import {
  ReconciliationGarageDrawer,
  type ReconciliationGarageTarget,
} from "@/v2/modules/cases-garage";
import type { V2DropdownItem } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

export interface GarageReconcileLookup {
  /** Mục "Đối soát thu chi & hóa đơn" cho nhóm Tra cứu; rỗng khi không có quyền. */
  lookupItems: V2DropdownItem[];
  overlay: React.ReactNode;
}

/**
 * Đối soát thu chi & hóa đơn PDV theo kỳ trên trang Tài chính garage. Drawer thuộc module cases-garage
 * nên được ghép ở tầng app, module thu chi chỉ nhận mục menu và overlay.
 */
export function useGarageReconcileLookup(): GarageReconcileLookup {
  const { t } = useV2Translation();
  const canReconcile = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.READ,
  });
  const [target, setTarget] = React.useState<ReconciliationGarageTarget | null>(
    null,
  );
  const label = t(
    "v2.reconciliationGarage.button",
    "Đối soát thu chi & hóa đơn",
  );
  const lookupItems = React.useMemo<V2DropdownItem[]>(
    () =>
      canReconcile
        ? [
            {
              key: "reconcile",
              label,
              icon: <FileCheck2 className="h-4 w-4" />,
              onClick: () => setTarget({}),
            },
          ]
        : [],
    [canReconcile, label],
  );
  const overlay = React.useMemo(
    () =>
      canReconcile ? (
        <ReconciliationGarageDrawer
          target={target}
          onClose={() => setTarget(null)}
        />
      ) : null,
    [canReconcile, target],
  );
  return { lookupItems, overlay };
}
