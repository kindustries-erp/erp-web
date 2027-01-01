import type * as React from "react";
import { ReconciliationHistoryPanel } from "@/v2/core/reconciliation";
import {
  DrawerSection,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GarageReconPeriods } from "../../components/garage-recon-periods";
import { GarageReconSessions } from "../../components/garage-recon-sessions";
import { useGarageReconTabSync } from "../../hooks/useGarageReconTabSync";
import {
  GARAGE_RECON_TEXT_SCOPE,
  useReconciliationGaragePort,
} from "../../hooks/useReconciliationGaragePort";
import { openGarageReconciliation } from "../../pages/garage-reconciliation/garageReconciliationUrl";
import "../../reconciliationGarage.locale";

export interface ReconciliationGarageDrawerProps {
  open: boolean;
  onClose: () => void;
}

/** Cửa vào đối soát garage: chọn kỳ, làm tiếp kỳ đang điền dở, xem và hoàn tác các lần ghi. */
export const ReconciliationGarageDrawer: React.FC<
  ReconciliationGarageDrawerProps
> = ({ open, onClose }) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const port = useReconciliationGaragePort({});
  useGarageReconTabSync();
  const canRevert = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const k = (key: string) => t(`${GARAGE_RECON_TEXT_SCOPE}.${key}`);

  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      mode="view"
      title={k("button")}
      layout="1-column"
      size="lg"
    >
      {open && (
        <div className="flex min-w-0 flex-col gap-4">
          <DrawerSection title={k("drawer.pickPeriod")}>
            <V2Text color="muted" className="mb-2">
              {k(isMobile ? "drawer.mobileHint" : "drawer.pickHint")}
            </V2Text>
            <GarageReconPeriods onOpen={openGarageReconciliation} />
          </DrawerSection>
          <DrawerSection title={k("drawer.inProgress")}>
            <GarageReconSessions onOpen={openGarageReconciliation} />
          </DrawerSection>
          <DrawerSection title={k("drawer.history")}>
            <ReconciliationHistoryPanel port={port} canRevert={canRevert} />
          </DrawerSection>
        </div>
      )}
    </V2StandardDrawer>
  );
};
ReconciliationGarageDrawer.displayName = "ReconciliationGarageDrawer";
