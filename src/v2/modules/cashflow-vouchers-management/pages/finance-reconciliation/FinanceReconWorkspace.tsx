import * as React from "react";
import { CheckCheck, Info } from "lucide-react";
import {
  ReconciliationWorkspace,
  periodTitle,
  type ReconciliationPageTools,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import { SpreadsheetToolbarButton } from "@/v2/core/spreadsheet-core";
import { V2Button } from "@/v2/shared/components";
import type {
  FinanceReconUiState,
  FinanceReconView,
  SetFinanceReconUi,
} from "../../domain/financeRecon.type";
import { financeVerdictFilters } from "../../domain/financeReconSheet.rule";
import { FinanceReconHistoryDrawer } from "../../drawers/finance-recon-history-drawer";
import { useFinanceReconReview } from "../../hooks/useFinanceReconReview";
import { FinanceReconReview } from "./FinanceReconReview";
import { useFinanceReconWorkspace } from "./FinanceReconWorkspace.hook";
import { FINANCE_RECON_MEMORY } from "./useFinanceReconSheetView";

export interface FinanceReconWorkspaceProps extends ReconciliationPageTools {
  view: FinanceReconView;
  ui: FinanceReconUiState;
  setUi: SetFinanceReconUi;
  canUpdate: boolean;
  canUpdateInvoices: boolean;
  k: ReconciliationTranslate;
}

const GUIDE_TOPICS = ["manyInvoices", "manyStatements", "full"];

/** Hai sheet điền và ba sheet tra cứu trên cùng một bản nháp. Cha đổi `key` khi có số liệu mới. */
export const FinanceReconWorkspace: React.FC<FinanceReconWorkspaceProps> = ({
  view,
  ui,
  setUi,
  canUpdate,
  canUpdateInvoices,
  k,
  ...props
}) => {
  const state = useFinanceReconWorkspace(
    view,
    ui,
    setUi,
    { canUpdate, canUpdateInvoices },
    k,
  );
  const { draft, cardToggle } = state;
  const review = useFinanceReconReview({
    view,
    model: state.model,
    flush: draft.flush,
    getVersion: draft.getVersion,
    onApplied: props.onReload,
    k,
  });
  const refresh = async () => {
    if (await draft.flush()) props.onRefresh(draft.getVersion());
  };
  const [history, setHistory] = React.useState(false);
  const title = k(`page.title.${view.sourceType}`);
  const period = periodTitle(view.dateFrom, view.dateTo, k);
  const time = new Date(view.at).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <>
      <ReconciliationWorkspace
        memory={FINANCE_RECON_MEMORY}
        title={title}
        subtitle={`${period} · ${k("page.snapshotAt", { time })}`}
        fileTitle={`${title} ${period}`}
        view={state.sheetView}
        draft={draft}
        review={review}
        ui={state.ui}
        setUi={setUi}
        verdicts={financeVerdictFilters(ui.sheet)}
        canUpdate={canUpdate}
        isMobile={state.isMobile}
        filled={state.filled}
        moved={view.moved.length}
        describeCell={state.describeCell}
        getEditor={state.getEditor}
        onEdit={state.edit}
        onOpenLink={state.openLink}
        onAcceptSuggestion={state.acceptSuggestion}
        onAdd={state.addNext}
        guideTopics={GUIDE_TOPICS}
        hasLocks
        editedRowIds={state.editedRowIds}
        getRowMenu={state.getRowMenu}
        renderRowCard={state.renderRowCard}
        highlightRowId={ui.highlight}
        action={
          state.strongCount > 0 && (
            <V2Button
              size="sm"
              variant="outline"
              onClick={state.acceptStrong}
              leftIcon={<CheckCheck className="h-4 w-4" />}
            >
              {k("page.acceptStrong", { count: state.strongCount })}
            </V2Button>
          )
        }
        tools={
          cardToggle && (
            <SpreadsheetToolbarButton
              label={k("page.card.toggle")}
              icon={<Info className="h-3.5 w-3.5" />}
              active={cardToggle.on}
              onClick={cardToggle.toggle}
            />
          )
        }
        refreshing={props.refreshing}
        onRefresh={() => void refresh()}
        onReload={props.onReload}
        onHistory={() => setHistory(true)}
        onClose={props.onClose}
      />
      <FinanceReconHistoryDrawer
        open={history}
        sourceType={view.sourceType}
        onClose={() => setHistory(false)}
        canRevert={canUpdate}
        onReverted={async () => {
          if (await draft.flush()) props.onReload();
        }}
      />
      <FinanceReconReview review={review} canUpdate={canUpdate} k={k} />
    </>
  );
};
FinanceReconWorkspace.displayName = "FinanceReconWorkspace";
