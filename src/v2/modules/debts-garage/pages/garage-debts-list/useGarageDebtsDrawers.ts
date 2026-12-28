import * as React from "react";
import type {
  DebtAgingHorizon,
  DebtExcessKind,
  DebtGroupBy,
} from "@/v2/core/debts";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";
import { useGarageDebtsDrawerParams } from "./useGarageDebtsDrawerParams";

/** Drawer nhóm, mốc tuổi nợ và thu/chi vượt: trạng thái trên URL và các ô drawer thu nhỏ được. */
export function useGarageDebtsDrawers(groupBy: DebtGroupBy) {
  const params = useGarageDebtsDrawerParams();
  const { selectedGroup, horizon, excess } = params;
  const groupSlots = useV2DockedDrawerSlots<SelectedDebtGroup>(
    (g) => `debt-group:${g.direction}:${g.groupBy}:${g.groupKey}`,
  );
  const horizonSlots = useV2DockedDrawerSlots<DebtAgingHorizon>(
    (h) => `debt-horizon:${groupBy}:${h}`,
  );
  const excessSlots = useV2DockedDrawerSlots<DebtExcessKind>(
    (kind) => `debt-excess:${kind}`,
  );
  React.useEffect(() => {
    groupSlots.setDrawer(selectedGroup);
  }, [selectedGroup]);
  React.useEffect(() => {
    horizonSlots.setDrawer(horizon);
  }, [horizon]);
  React.useEffect(() => {
    excessSlots.setDrawer(excess);
  }, [excess]);
  return {
    ...params,
    renderGroupDrawers: groupSlots.renderSlots,
    renderHorizonDrawers: horizonSlots.renderSlots,
    renderExcessDrawers: excessSlots.renderSlots,
  };
}
