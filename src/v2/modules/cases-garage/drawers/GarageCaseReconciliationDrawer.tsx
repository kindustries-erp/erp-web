import "../garageCaseReconciliation.locale";
import * as React from "react";
import {
  ReconciliationPanel,
  useReconciliationPanel,
} from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { buildGarageReconReviewView } from "../domain/garageReconReview.columns";
import {
  GARAGE_RECON_TEXT_SCOPE,
  useGarageCaseReconciliationPort,
} from "../hooks/useGarageCaseReconciliationPort";

export interface GarageCaseReconciliationTarget {
  /** Có: đối chiếu riêng một phiếu dịch vụ. Không: mọi PDV trong kỳ. */
  caseId?: string;
  caseCode?: string;
}

export interface GarageCaseReconciliationDrawerProps {
  target: GarageCaseReconciliationTarget | null;
  onClose: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");
const toDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Đối chiếu thu chi phiếu dịch vụ bằng file Excel: tải file, điền, tải lên, tạo phiếu. */
export function GarageCaseReconciliationDrawer({
  target,
  onClose,
}: GarageCaseReconciliationDrawerProps) {
  const { t } = useV2Translation();
  const open = target !== null;
  const caseId = target?.caseId;
  const port = useGarageCaseReconciliationPort({ caseId });
  const state = useReconciliationPanel(port, open);
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const today = new Date();
  const close = () => {
    state.reset();
    onClose();
  };
  const scope = GARAGE_RECON_TEXT_SCOPE;
  const reviewView = React.useMemo(
    () => buildGarageReconReviewView(t, scope),
    [t, scope],
  );

  return (
    <V2StandardDrawer
      open={open}
      onClose={close}
      mode="view"
      title={
        target?.caseCode
          ? t(`${scope}.titleCase`, { code: target.caseCode })
          : t(`${scope}.title`)
      }
      layout="1-column"
      size="lg"
      actions={
        canUpdate && state.canApply
          ? [
              {
                label: t(`${scope}.preview.apply`, {
                  count: state.selected.length,
                }),
                primary: true,
                disabled: !state.selected.length || state.applying.isPending,
                onClick: () => state.setConfirming(true),
              },
            ]
          : []
      }
    >
      <ReconciliationPanel
        key={caseId ?? "period"}
        state={state}
        canUpdate={canUpdate}
        hideRange={Boolean(caseId)}
        reviewView={reviewView}
        defaultFrom={toDay(new Date(today.getFullYear(), today.getMonth(), 1))}
        defaultTo={toDay(today)}
      />
    </V2StandardDrawer>
  );
}
