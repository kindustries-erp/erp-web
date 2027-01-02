import * as React from "react";
import { Info } from "lucide-react";
import {
  ReconciliationTextScope,
  ReconciliationWorkspace,
  type ReconciliationPageTools,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import { SpreadsheetToolbarButton } from "@/v2/core/spreadsheet-core";
import { V2ConfirmModal } from "@/v2/shared/components";
import type {
  GarageReconLinkKey,
  GarageReconUiState,
  GarageReconWebView,
  SetGarageReconUi,
} from "../../domain/garageReconWeb.type";
import { GARAGE_RECON_VERDICTS } from "../../domain/garageReconWebSheet.rule";
import { GarageReconHistoryDrawer } from "../../drawers/garage-recon-history-drawer";
import { useGarageReconCaseChanges } from "../../hooks/useGarageReconCaseChanges";
import {
  GARAGE_RECON_WEB_SCOPE,
  useGarageReconReview,
} from "../../hooks/useGarageReconReview";
import { GarageReconReview } from "./GarageReconReview";
import { useGarageReconWorkspace } from "./GarageReconWorkspace.hook";
import { GARAGE_RECON_MEMORY } from "./useGarageReconSheetView";

export interface GarageReconWorkspaceProps extends ReconciliationPageTools {
  view: GarageReconWebView;
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  canUpdate: boolean;
  /** Được đổi, gỡ sao kê và hóa đơn đã ghi. */
  canRelink: Record<GarageReconLinkKey, boolean>;
  /** Có: đang đối soát riêng phiếu này. */
  caseId?: string;
  k: ReconciliationTranslate;
}

const GUIDE_TOPICS = ["sameDocument", "manyPayments", "replace"];

/** Sáu sheet đối soát với nháp của người dùng. Cha đổi `key` khi có số liệu mới. */
export const GarageReconWorkspace: React.FC<GarageReconWorkspaceProps> = ({
  view,
  ui,
  setUi,
  canUpdate,
  canRelink,
  k,
  ...props
}) => {
  const state = useGarageReconWorkspace(
    view,
    ui,
    setUi,
    canUpdate,
    canRelink,
    k,
  );
  const { draft } = state;
  const review = useGarageReconReview({
    sessionId: view.id,
    flush: draft.flush,
    getVersion: draft.getVersion,
    onApplied: props.onReload,
  });
  const refresh = async () => {
    if (await draft.flush()) props.onRefresh(draft.getVersion());
  };
  useGarageReconCaseChanges(() => void refresh());
  const [history, setHistory] = React.useState(false);

  return (
    <ReconciliationTextScope.Provider value={GARAGE_RECON_WEB_SCOPE}>
      <ReconciliationWorkspace
        memory={GARAGE_RECON_MEMORY}
        title={state.title}
        subtitle={state.subtitle}
        fileTitle={state.fileTitle}
        view={state.sheetView}
        draft={draft}
        review={review}
        ui={ui}
        setUi={setUi}
        verdicts={GARAGE_RECON_VERDICTS}
        canUpdate={canUpdate}
        isMobile={state.isMobile}
        filled={state.filled}
        moved={view.moved.length}
        describeCell={state.describeCell}
        getEditor={state.getEditor}
        onEdit={state.edit}
        onOpenLink={state.openLink}
        onRemoveRow={state.askRemove}
        editedRowIds={state.editedRowIds}
        getRowMenu={state.getRowMenu}
        renderRowCard={state.renderRowCard}
        highlightRowId={ui.highlight}
        onAddRow={state.addRow}
        guideTopics={GUIDE_TOPICS}
        tools={
          state.cardToggle && (
            <SpreadsheetToolbarButton
              label={k("page.card.toggle")}
              icon={<Info className="h-3.5 w-3.5" />}
              active={state.cardToggle.on}
              onClick={state.cardToggle.toggle}
            />
          )
        }
        refreshing={props.refreshing}
        onRefresh={() => void refresh()}
        onReload={props.onReload}
        onHistory={() => setHistory(true)}
        onClose={props.onClose}
      />
      <V2ConfirmModal
        open={state.removing !== null}
        variant="danger"
        title={k("page.removeRow")}
        message={k("page.removeConfirm")}
        onCancel={state.cancelRemove}
        onConfirm={state.confirmRemove}
      />
      <GarageReconHistoryDrawer
        open={history}
        onClose={() => setHistory(false)}
        caseId={props.caseId}
        canRevert={canUpdate}
        onReverted={async () => {
          if (await draft.flush()) props.onReload();
        }}
      />
      <GarageReconReview review={review} canUpdate={canUpdate} />
    </ReconciliationTextScope.Provider>
  );
};
GarageReconWorkspace.displayName = "GarageReconWorkspace";
