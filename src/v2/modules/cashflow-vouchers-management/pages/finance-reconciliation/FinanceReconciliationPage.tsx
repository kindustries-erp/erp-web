import * as React from "react";
import { CASHFLOW_SOURCE_RESOURCE } from "@/v2/core/cashflow-vouchers";
import {
  INITIAL_RECONCILIATION_FILTERS,
  ReconciliationBranchGate,
  ReconciliationPage,
  ReconciliationTextScope,
  useReconciliationSession,
  useReconciliationText,
} from "@/v2/core/reconciliation";
import { V2PermissionGate } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { financeReconWebApi } from "../../api/financeReconWebApi";
import type {
  FinanceReconScope,
  FinanceReconUiState,
  SetFinanceReconUi,
} from "../../domain/financeRecon.type";
import { FINANCE_RECON_TEXT_SCOPE } from "../../financeReconciliation.locale";
import {
  readFinanceReconScope,
  readFinanceReconSheet,
} from "./financeReconciliationUrl";
import { FinanceReconWorkspace } from "./FinanceReconWorkspace";

const HOME = "/cashflow-management";

const PageBody: React.FC<{ scope: FinanceReconScope | null }> = ({ scope }) => {
  const k = useReconciliationText();
  const canUpdate = useV2HasPermission({
    collection: CASHFLOW_SOURCE_RESOURCE[scope?.sourceType ?? "BANK"],
    action: V2ErpAction.UPDATE,
  });
  const canUpdateInvoices = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.UPDATE,
  });
  const [ui, setUiState] = React.useState<FinanceReconUiState>(() => ({
    ...INITIAL_RECONCILIATION_FILTERS,
    sheet: readFinanceReconSheet(window.location.search),
    views: {},
    highlight: null,
  }));
  const setUi = React.useCallback<SetFinanceReconUi>(
    (patch) => setUiState((current) => ({ ...current, ...patch })),
    [],
  );
  const session = useReconciliationSession(
    "v2-finance-reconciliation-web",
    scope,
    financeReconWebApi,
  );
  return (
    <ReconciliationPage
      hasScope={scope !== null}
      session={session}
      homeUrl={HOME}
    >
      {(view, tools) => (
        <FinanceReconWorkspace
          key={`${view.id}:${view.version}:${view.at}`}
          view={view}
          ui={ui}
          setUi={setUi}
          canUpdate={canUpdate}
          canUpdateInvoices={canUpdateInvoices}
          {...tools}
          k={k}
        />
      )}
    </ReconciliationPage>
  );
};

/** Đối soát dòng tiền với hóa đơn ngay trên web, toàn màn hình. Cần quyền xem nguồn tiền và xem hóa đơn. */
export const FinanceReconciliationPage: React.FC = () => {
  const [scope] = React.useState(() =>
    readFinanceReconScope(window.location.search),
  );
  const collection = CASHFLOW_SOURCE_RESOURCE[scope?.sourceType ?? "BANK"];
  return (
    <main className="flex h-dvh min-w-0 flex-col bg-[var(--surface)] text-foreground">
      <ReconciliationTextScope.Provider value={FINANCE_RECON_TEXT_SCOPE}>
        <V2PermissionGate
          permission={{
            collection,
            action: V2ErpAction.READ,
          }}
        >
          <V2PermissionGate
            permission={{
              collection: V2ErpResource.INVOICES,
              action: V2ErpAction.READ,
            }}
          >
            <ReconciliationBranchGate
              collections={[collection, V2ErpResource.INVOICES]}
            >
              <PageBody scope={scope} />
            </ReconciliationBranchGate>
          </V2PermissionGate>
        </V2PermissionGate>
      </ReconciliationTextScope.Provider>
    </main>
  );
};
FinanceReconciliationPage.displayName = "FinanceReconciliationPage";
