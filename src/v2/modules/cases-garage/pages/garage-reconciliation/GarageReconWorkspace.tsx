import * as React from "react";
import {
  ReconciliationFilterBar,
  ReconciliationHiddenColumns,
  ReconciliationSheetGrid,
  ReconciliationTextScope,
} from "@/v2/core/reconciliation";
import {
  SheetTabsBar,
  SpreadsheetCrosshairToggle,
} from "@/v2/core/spreadsheet-core";
import { V2ConfirmModal } from "@/v2/shared/components";
import type {
  GarageReconSheetKey,
  GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import {
  GARAGE_RECON_WEB_SCOPE,
  useGarageReconReview,
} from "../../hooks/useGarageReconReview";
import { GarageReconDownload } from "../../components/garage-recon-download";
import { GarageReconNotices } from "../../components/garage-recon-notices";
import { GarageReconToolbar } from "../../components/garage-recon-toolbar";
import { GarageReconWorkbookButton } from "../../components/garage-recon-workbook-button";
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
  k,
  ...props
}) => {
  const state = useGarageReconWorkspace(view, ui, setUi, canUpdate, k);
  const { draft } = state;
  const review = useGarageReconReview({
    sessionId: view.id,
    flush: draft.flush,
    getVersion: draft.getVersion,
    onApplied: props.onReload,
  });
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
        onHideColumns={state.hideColumns}
        onShowColumns={
          state.hidden.columns.length ? () => state.hidden.onShow() : undefined
        }
        describeCell={state.describeCell}
        getEditor={state.getEditor}
        onEdit={state.edit}
        onUndo={draft.undo}
        onRedo={draft.redo}
        onSave={() => void draft.flush()}
        onFind={() => searchRef.current?.select()}
        onOpenLink={state.openLink}
        onRemoveRow={state.askRemove}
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
              showVerdict={state.sheet === "work"}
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
                  <ReconciliationHiddenColumns {...state.hidden} />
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
              onRefresh={async () => {
                if (await draft.flush()) props.onRefresh(draft.getVersion());
              }}
              onCheck={review.check}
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
              onSelectSheet={(id) =>
                setUi({ sheet: id as GarageReconSheetKey, highlight: null })
              }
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
      <GarageReconReview review={review} canUpdate={canUpdate} />
    </ReconciliationTextScope.Provider>
  );
};
GarageReconWorkspace.displayName = "GarageReconWorkspace";
