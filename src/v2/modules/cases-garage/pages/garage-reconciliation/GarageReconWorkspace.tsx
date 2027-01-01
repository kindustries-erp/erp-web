import * as React from "react";
import { Info } from "lucide-react";
import {
  ReconciliationColumnsButton,
  ReconciliationFilterBar,
  ReconciliationSheetGrid,
  ReconciliationTextScope,
} from "@/v2/core/reconciliation";
import {
  SheetTabsBar,
  SpreadsheetCrosshairToggle,
  SpreadsheetToolbarButton,
} from "@/v2/core/spreadsheet-core";
import { V2ConfirmModal } from "@/v2/shared/components";
import type {
  GarageReconLinkKey,
  GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import {
  GARAGE_RECON_WEB_SCOPE,
  useGarageReconReview,
} from "../../hooks/useGarageReconReview";
import { useGarageReconCaseChanges } from "../../hooks/useGarageReconCaseChanges";
import { GarageReconDownload } from "../../components/garage-recon-download";
import { GarageReconNotices } from "../../components/garage-recon-notices";
import { GarageReconToolbar } from "../../components/garage-recon-toolbar";
import { GarageReconWorkbookButton } from "../../components/garage-recon-workbook-button";
import { GarageReconHistoryDrawer } from "../../drawers/garage-recon-history-drawer";
import { GarageReconReview } from "./GarageReconReview";
import { useGarageReconWorkspace } from "./GarageReconWorkspace.hook";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";

export interface GarageReconWorkspaceProps {
  view: GarageReconWebView;
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  canUpdate: boolean;
  /** Được đổi, gỡ sao kê và hóa đơn đã ghi. */
  canRelink: Record<GarageReconLinkKey, boolean>;
  /** Có: đang đối soát riêng phiếu này. */
  caseId?: string;
  /** Lấy số liệu mới, giữ nháp ở bản `version`. */
  onRefresh: (version: number) => void;
  /** Đọc lại phiên từ máy chủ (sau khi ghi, hoặc nháp đổi ở nơi khác). */
  onReload: () => void;
  refreshing: boolean;
  onClose: () => void;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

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
  const searchRef = React.useRef<HTMLInputElement>(null);

  return (
    <ReconciliationTextScope.Provider value={GARAGE_RECON_WEB_SCOPE}>
      <ReconciliationSheetGrid
        sheetKey={state.sheet}
        widthsKey={`garage-recon.${state.sheet}`}
        ariaLabel={state.sheetLabel}
        columns={state.columns}
        rows={state.rows}
        totals={state.totals}
        view={state.gridView}
        onViewChange={state.setGridView}
        getFilterOptions={state.getFilterOptions}
        layout={state.layout}
        describeCell={state.describeCell}
        getEditor={state.getEditor}
        onEdit={state.edit}
        onUndo={draft.undo}
        onRedo={draft.redo}
        onSave={() => void draft.flush()}
        onFind={() => searchRef.current?.select()}
        onStepSheet={state.stepSheet}
        onOpenLink={state.openLink}
        onRemoveRow={state.askRemove}
        editedRowIds={state.sheet === "work" ? state.editedRowIds : undefined}
        getRowMenu={state.getRowMenu}
        renderRowCard={state.renderRowCard}
        highlightRowId={ui.highlight}
        emptyLabel={k("page.empty")}
      >
        {({ formulaBar, grid, stats }) => (
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5">
            <GarageReconToolbar
              title={state.title}
              subtitle={state.subtitle}
              ui={ui}
              setUi={setUi}
              searchRef={searchRef}
              filter={
                state.sheet === "work"
                  ? "verdict"
                  : state.hasDocumentScope
                    ? "documents"
                    : null
              }
              canFill={state.canFill}
              filled={state.filled}
              draftStatus={draft.status}
              savedAt={draft.savedAt}
              onSaveDraft={() => void draft.flush()}
              canUndo={draft.canUndo}
              canRedo={draft.canRedo}
              onUndo={draft.undo}
              onRedo={draft.redo}
              formula={formulaBar}
              onAddRow={state.addRow}
              tools={
                <>
                  <SpreadsheetCrosshairToggle />
                  {state.cardToggle && (
                    <SpreadsheetToolbarButton
                      label={k("page.card.toggle")}
                      icon={<Info className="h-3.5 w-3.5" />}
                      active={state.cardToggle.on}
                      onClick={state.cardToggle.toggle}
                    />
                  )}
                  <ReconciliationColumnsButton {...state.columnsButton} />
                  <GarageReconDownload
                    title={state.fileTitle}
                    {...state.download}
                    k={k}
                  />
                  <GarageReconWorkbookButton
                    title={state.fileTitle}
                    activeKey={state.sheet}
                    getSheets={state.shownSheets}
                    k={k}
                  />
                </>
              }
              refreshing={props.refreshing}
              checking={review.checking}
              onRefresh={() => void refresh()}
              onCheck={review.check}
              onHistory={() => setHistory(true)}
              onClose={props.onClose}
              k={k}
            />
            <GarageReconNotices
              conflict={draft.status === "conflict"}
              onReload={props.onReload}
              reloading={props.refreshing}
              moved={view.moved.length}
              isMobile={state.isMobile}
              canUpdate={canUpdate}
              issues={review.issues}
              k={k}
            />
            <ReconciliationFilterBar {...state.filterBar} />
            {grid}
            <SheetTabsBar
              sheets={state.sheets.map(({ key, label }) => ({
                id: key,
                name: label,
              }))}
              activeSheetId={state.sheet}
              stats={stats}
              onSelectSheet={state.selectSheet}
            />
          </div>
        )}
      </ReconciliationSheetGrid>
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
