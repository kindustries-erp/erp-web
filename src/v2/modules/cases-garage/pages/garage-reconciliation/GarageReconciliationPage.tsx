import * as React from "react";
import {
  INITIAL_RECONCILIATION_FILTERS,
  ReconciliationBranchGate,
  ReconciliationPage,
  ReconciliationTextScope,
  scopedReconciliationText,
} from "@/v2/core/reconciliation";
import { V2PermissionGate } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GARAGE_RECON_WEB_SCOPE } from "../../hooks/useGarageReconReview";
import { useGarageReconSession } from "../../hooks/useGarageReconSession";
import "../../reconciliationGarageWeb.locale";
import { GarageReconWorkspace } from "./GarageReconWorkspace";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconWeb.type";
import { readGarageReconScope } from "./garageReconciliationUrl";

const COLLECTION = V2ErpResource.GARAGE_CASHFLOW;
const HOME = "/cases-garage?tab=garage";

const INITIAL_UI: GarageReconUiState = {
  ...INITIAL_RECONCILIATION_FILTERS,
  sheet: "work",
  views: {},
  highlight: null,
};

const PageBody: React.FC = () => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, GARAGE_RECON_WEB_SCOPE);
  const canUpdate = useV2HasPermission({
    collection: COLLECTION,
    action: V2ErpAction.CREATE,
  });
  const canLink = useV2HasPermission({
    collection: COLLECTION,
    action: V2ErpAction.UPDATE,
  });
  const canChangeDebt = useV2HasPermission({
    collection: V2ErpResource.GARAGE_DEBTS,
    action: V2ErpAction.UPDATE,
  });
  const [scope] = React.useState(() =>
    readGarageReconScope(window.location.search),
  );
  const [ui, setUiState] = React.useState(INITIAL_UI);
  const setUi: SetGarageReconUi = (patch) =>
    setUiState((current) => ({ ...current, ...patch }));
  const session = useGarageReconSession(scope);
  return (
    <ReconciliationTextScope.Provider value={GARAGE_RECON_WEB_SCOPE}>
      <ReconciliationPage
        hasScope={scope !== null}
        session={session}
        homeUrl={HOME}
      >
        {(view, tools) => (
          <GarageReconWorkspace
            key={`${view.id}:${view.version}:${view.snapshotAt}`}
            view={view}
            ui={ui}
            setUi={setUi}
            canUpdate={canUpdate}
            canRelink={{
              statementCode: canLink,
              invoiceCode: canLink && canChangeDebt,
            }}
            caseId={scope && "caseId" in scope ? scope.caseId : undefined}
            {...tools}
            k={k}
          />
        )}
      </ReconciliationPage>
    </ReconciliationTextScope.Provider>
  );
};

/** Đối soát phiếu dịch vụ ngay trên web, toàn màn hình, cùng sáu sheet và quy tắc với file Excel. */
export const GarageReconciliationPage: React.FC = () => (
  <main className="flex h-dvh min-w-0 flex-col bg-[var(--surface)] text-foreground">
    <V2PermissionGate
      permission={{ collection: COLLECTION, action: V2ErpAction.READ }}
    >
      <ReconciliationBranchGate collections={[COLLECTION]}>
        <PageBody />
      </ReconciliationBranchGate>
    </V2PermissionGate>
  </main>
);
GarageReconciliationPage.displayName = "GarageReconciliationPage";
