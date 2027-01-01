import * as React from "react";
import {
  ReconciliationHistoryPanel,
  scopedReconciliationText,
} from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { announceGarageReconApplied } from "../../hooks/useGarageReconTabSync";
import {
  GARAGE_RECON_TEXT_SCOPE,
  useReconciliationGaragePort,
} from "../../hooks/useReconciliationGaragePort";

export interface GarageReconHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Có: chỉ các lần ghi có phiếu này. */
  caseId?: string;
  canRevert: boolean;
  /** Vừa hoàn tác: trang lấy lại số liệu. */
  onReverted: () => void;
}

/** Lịch sử ghi mở ngay trong trang đối soát, để hoàn tác mà không phải quay về trang garage. */
export const GarageReconHistoryDrawer: React.FC<
  GarageReconHistoryDrawerProps
> = ({ open, onClose, caseId, canRevert, onReverted }) => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, GARAGE_RECON_TEXT_SCOPE);
  const source = useReconciliationGaragePort({ caseId });
  const port = {
    ...source,
    onDataChanged: () => {
      source.onDataChanged();
      announceGarageReconApplied();
      onReverted();
    },
  };
  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      mode="view"
      title={k("drawer.history")}
      layout="1-column"
      size="lg"
    >
      {open && <ReconciliationHistoryPanel port={port} canRevert={canRevert} />}
    </V2StandardDrawer>
  );
};
GarageReconHistoryDrawer.displayName = "GarageReconHistoryDrawer";
