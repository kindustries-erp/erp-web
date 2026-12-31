import * as React from "react";
import {
  ReconciliationReviewDrawer,
  ReconciliationSheetGrid,
  ReconciliationTextScope,
} from "@/v2/core/reconciliation";
import { SheetTabsBar } from "@/v2/core/spreadsheet-core";
import { V2ConfirmModal, formatDisplayDate } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildGarageReconReviewView } from "../../domain/garageReconReview.columns";
import type {
  GarageReconSheetKey,
  GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import {
  GARAGE_RECON_WEB_SCOPE,
  useGarageReconReview,
} from "../../hooks/useGarageReconReview";
import { GarageReconNotices } from "../../components/garage-recon-notices";
import { GarageReconToolbar } from "../../components/garage-recon-toolbar";
import { GarageReconWorkbookButton } from "../../components/garage-recon-workbook-button";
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
  const { t } = useV2Translation();
  const state = useGarageReconWorkspace(view, ui, setUi, canUpdate, k);
  const { draft } = state;
  const review = useGarageReconReview({
    sessionId: view.id,
    flush: draft.flush,
    getVersion: draft.getVersion,
    onApplied: props.onReload,
  });
  const reviewView = React.useMemo(
    () => buildGarageReconReviewView(t, GARAGE_RECON_WEB_SCOPE),
    [t],
  );
  const period = view.dateFrom
    ? `${formatDisplayDate(view.dateFrom)} - ${formatDisplayDate(view.dateTo)}`
    : null;
  const caseCode = view.sheets.find((s) => s.key === "info")?.rows[0]?.caseCode;
  const title = period
    ? k("page.title")
    : `${k("page.titleCase")} ${caseCode ?? ""}`;
  const { preview } = review;
  const searchRef = React.useRef<HTMLInputElement>(null);

  return (
    <ReconciliationTextScope.Provider value={GARAGE_RECON_WEB_SCOPE}>
      <ReconciliationSheetGrid
        sheetKey={state.sheet}
        widthsKey={`garage-recon.${state.sheet}`}
        ariaLabel={state.sheets.find((s) => s.key === state.sheet)?.label ?? ""}
        columns={state.columns}
        rows={state.rows}
        totals={state.totals}
        view={state.gridView}
        onViewChange={(next) =>
          setUi({ views: { ...ui.views, [state.sheet]: next } })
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
              title={title}
              subtitle={[
                period,
                k("page.snapshotAt", {
                  time: new Date(view.snapshotAt).toLocaleString("vi-VN", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }),
                }),
              ]
                .filter(Boolean)
                .join(" · ")}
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
              workbook={
                <GarageReconWorkbookButton
                  title={[title, period].filter(Boolean).join(" ")}
                  activeKey={state.sheet}
                  getSheets={state.workbookSheets}
                  k={k}
                />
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
      {preview?.review && (
        <ReconciliationReviewDrawer
          key={preview.batchId}
          open
          onClose={review.close}
          review={preview.review}
          changes={preview.changes}
          view={reviewView}
          selected={review.selected}
          onSelectionChange={review.setSelected}
          canApply={canUpdate && preview.changes.length > 0}
          applying={review.applying}
          confirming={review.confirming}
          onConfirmingChange={review.setConfirming}
          onApply={review.apply}
        />
      )}
    </ReconciliationTextScope.Provider>
  );
};
GarageReconWorkspace.displayName = "GarageReconWorkspace";
