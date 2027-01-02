import type * as React from "react";
import {
  ReconciliationHistoryPanel,
  useReconciliationText,
} from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { announceFinanceReconApplied } from "../../hooks/useFinanceReconSync";
import { useReconciliationFinancePort } from "../../hooks/useReconciliationFinancePort";

export interface FinanceReconHistoryDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  onClose: () => void;
  canRevert: boolean;
  /** Vừa hoàn tác: trang lấy lại số liệu. */
  onReverted: () => void;
}

/** Lịch sử ghi mở ngay trong trang đối soát, để hoàn tác mà không phải quay về trang Sao kê. */
export const FinanceReconHistoryDrawer: React.FC<
  FinanceReconHistoryDrawerProps
> = ({ open, sourceType, onClose, canRevert, onReverted }) => {
  const k = useReconciliationText();
  const source = useReconciliationFinancePort(sourceType);
  const port = {
    ...source,
    onDataChanged: () => {
      source.onDataChanged();
      announceFinanceReconApplied();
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
FinanceReconHistoryDrawer.displayName = "FinanceReconHistoryDrawer";
