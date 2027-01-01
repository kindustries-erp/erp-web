import * as React from "react";
import { scopedReconciliationText } from "@/v2/core/reconciliation";
import {
  V2Button,
  V2EmptyState,
  V2Loading,
  V2PermissionGate,
} from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { GARAGE_RECON_WEB_SCOPE } from "../../hooks/useGarageReconReview";
import { useGarageReconSession } from "../../hooks/useGarageReconSession";
import "../../reconciliationGarageWeb.locale";
import { GarageReconWorkspace } from "./GarageReconWorkspace";
import {
  INITIAL_GARAGE_RECON_UI,
  type SetGarageReconUi,
} from "../../domain/garageReconUi.type";
import { readGarageReconScope } from "./garageReconciliationUrl";

const COLLECTION = V2ErpResource.GARAGE_CASHFLOW;
const HOME = "/cases-garage?tab=garage";

/** Trang mở ở tab trình duyệt riêng: đóng tab, trình duyệt không cho thì về danh sách phiếu. */
const closePage = () => {
  window.close();
  window.setTimeout(() => window.location.assign(HOME), 200);
};

const PageBody: React.FC = () => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, GARAGE_RECON_WEB_SCOPE);
  const showToast = useV2ToastStore((s) => s.showToast);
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
  const [ui, setUiState] = React.useState(INITIAL_GARAGE_RECON_UI);
  const setUi: SetGarageReconUi = (patch) =>
    setUiState((current) => ({ ...current, ...patch }));
  const { query, refresh, reload } = useGarageReconSession(scope);
  const onError = (error: unknown) =>
    showToast({
      title: extractV2ApiError(error, k("page.refreshError")),
      variant: "destructive",
    });
  const back = (
    <V2Button variant="outline" onClick={closePage}>
      {k("page.close")}
    </V2Button>
  );

  if (!scope) {
    return (
      <V2EmptyState
        title={k("page.noScope")}
        description={k("page.noScopeHint")}
        action={back}
      />
    );
  }
  if (query.isPending) return <V2Loading text={k("page.loading")} />;
  if (query.isError) {
    return (
      <V2EmptyState
        title={k("page.loadError")}
        description={extractV2ApiError(query.error, "")}
        action={
          <div className="flex gap-2">
            <V2Button onClick={() => void query.refetch()}>
              {k("page.retry")}
            </V2Button>
            {back}
          </div>
        }
      />
    );
  }
  const view = query.data;
  return (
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
      caseId={"caseId" in scope ? scope.caseId : undefined}
      refreshing={refresh.isPending || reload.isPending}
      onRefresh={(version) =>
        refresh.mutate(
          { id: view.id, version },
          {
            onSuccess: () =>
              showToast({ title: k("page.refreshed"), variant: "success" }),
            onError,
          },
        )
      }
      onReload={() => reload.mutate(view.id, { onError })}
      onClose={closePage}
      k={k}
    />
  );
};

/** Đối soát phiếu dịch vụ ngay trên web, toàn màn hình, cùng sáu sheet và quy tắc với file Excel. */
export const GarageReconciliationPage: React.FC = () => (
  <main className="flex h-dvh min-w-0 flex-col bg-[var(--surface)] text-foreground">
    <V2PermissionGate
      permission={{ collection: COLLECTION, action: V2ErpAction.READ }}
    >
      <PageBody />
    </V2PermissionGate>
  </main>
);
GarageReconciliationPage.displayName = "GarageReconciliationPage";
