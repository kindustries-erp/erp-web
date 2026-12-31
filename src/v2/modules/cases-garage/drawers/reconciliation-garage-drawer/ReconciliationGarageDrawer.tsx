import "../../reconciliationGarage.locale";
import * as React from "react";
import {
  ReconciliationPanel,
  useReconciliationPanel,
} from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { buildGarageReconReviewView } from "../../domain/garageReconReview.columns";
import {
  GARAGE_RECON_TEXT_SCOPE,
  useReconciliationGaragePort,
} from "../../hooks/useReconciliationGaragePort";
import { useGarageReconTabSync } from "../../hooks/useGarageReconTabSync";
import { garageReconciliationUrl } from "../../pages/garage-reconciliation/garageReconciliationUrl";

export interface ReconciliationGarageTarget {
  /** Có: đối chiếu riêng một phiếu dịch vụ. Không: mọi PDV trong kỳ. */
  caseId?: string;
  caseCode?: string;
}

export interface ReconciliationGarageDrawerProps {
  target: ReconciliationGarageTarget | null;
  onClose: () => void;
}

/** Đối soát phiếu dịch vụ: mở trang web để điền thẳng, hoặc tải file Excel, điền rồi tải lên. */
export function ReconciliationGarageDrawer({
  target,
  onClose,
}: ReconciliationGarageDrawerProps) {
  const { t } = useV2Translation();
  const open = target !== null;
  const caseId = target?.caseId;
  const port = useReconciliationGaragePort({ caseId });
  const state = useReconciliationPanel(port, open);
  useGarageReconTabSync();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const month = v2MonthRange(currentV2Month());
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
        onOpenWeb={(range) =>
          window.open(
            garageReconciliationUrl(caseId ? { caseId } : range),
            "_blank",
            "noopener",
          )
        }
        defaultFrom={month.from}
        defaultTo={month.to}
      />
    </V2StandardDrawer>
  );
}
