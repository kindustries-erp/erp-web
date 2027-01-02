import * as React from "react";
import {
  SheetTabsBar,
  SpreadsheetCrosshairToggle,
} from "@/v2/core/spreadsheet-core";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { ReconciliationColumnsButton } from "../../molecules/reconciliation-columns-button";
import { ReconciliationDownload } from "../../molecules/reconciliation-download";
import { ReconciliationFilterBar } from "../../molecules/reconciliation-filter-bar";
import { ReconciliationGuide } from "../../molecules/reconciliation-guide";
import { ReconciliationLegend } from "../../molecules/reconciliation-legend";
import { ReconciliationNotices } from "../../molecules/reconciliation-notices";
import { ReconciliationWorkbookButton } from "../../molecules/reconciliation-workbook-button";
import { ReconciliationSheetGrid } from "../reconciliation-sheet-grid";
import { ReconciliationToolbar } from "../reconciliation-toolbar";
import type { ReconciliationWorkspaceProps } from "./ReconciliationWorkspace.type";

/** Khung trang đối soát: khối lệnh, thông báo, hàng bộ lọc, lưới và thanh sheet. */
export const ReconciliationWorkspace: React.FC<
  ReconciliationWorkspaceProps
> = ({ view, draft, review, isMobile, canUpdate, ...props }) => {
  const k = useReconciliationText();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const canFill = canUpdate && !isMobile;
  const save = () => void draft.flush();
  return (
    <ReconciliationSheetGrid
      sheetKey={view.sheet}
      widthsKey={`${props.memory}.${view.sheet}`}
      ariaLabel={view.sheetLabel}
      columns={view.columns}
      rows={view.rows}
      totals={view.totals}
      view={view.gridView}
      onViewChange={view.setGridView}
      getFilterOptions={view.getFilterOptions}
      layout={view.layout}
      formulas={view.formulas}
      describeCell={props.describeCell}
      getEditor={props.getEditor}
      onEdit={props.onEdit}
      onUndo={draft.undo}
      onRedo={draft.redo}
      onSave={save}
      onFind={() => searchRef.current?.select()}
      onStepSheet={view.stepSheet}
      onOpenLink={props.onOpenLink}
      onRemoveRow={props.onRemoveRow}
      onAcceptSuggestion={props.onAcceptSuggestion}
      onAdd={props.onAdd}
      editedRowIds={view.fillable ? props.editedRowIds : undefined}
      getRowMenu={props.getRowMenu}
      renderRowCard={props.renderRowCard}
      highlightRowId={props.highlightRowId}
      emptyLabel={k("page.empty")}
    >
      {({ formulaBar, grid, stats }) => (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5">
          <ReconciliationToolbar
            title={props.title}
            subtitle={props.subtitle}
            ui={props.ui}
            setUi={props.setUi}
            searchRef={searchRef}
            filter={
              view.fillable
                ? "verdict"
                : view.hasDocumentScope
                  ? "documents"
                  : null
            }
            verdicts={props.verdicts}
            canFill={canFill}
            filled={props.filled}
            draftStatus={draft.status}
            savedAt={draft.savedAt}
            onSaveDraft={save}
            canUndo={draft.canUndo}
            canRedo={draft.canRedo}
            onUndo={draft.undo}
            onRedo={draft.redo}
            formula={formulaBar}
            onAddRow={props.onAddRow}
            action={props.action}
            tools={
              <>
                <SpreadsheetCrosshairToggle />
                <ReconciliationGuide
                  {...view.guide}
                  topics={props.guideTopics}
                />
                {props.tools}
                <ReconciliationColumnsButton {...view.columnsButton} />
                <ReconciliationDownload
                  title={props.fileTitle}
                  {...view.download}
                  k={k}
                />
                <ReconciliationWorkbookButton
                  title={props.fileTitle}
                  activeKey={view.sheet}
                  getSheets={view.formulaSheets}
                  k={k}
                />
              </>
            }
            refreshing={props.refreshing}
            checking={review.checking}
            onRefresh={props.onRefresh}
            onCheck={review.check}
            onHistory={props.onHistory}
            onClose={props.onClose}
            k={k}
          />
          <ReconciliationNotices
            conflict={draft.status === "conflict"}
            onReload={props.onReload}
            reloading={props.refreshing}
            moved={props.moved}
            isMobile={isMobile}
            canUpdate={canUpdate}
            issues={review.issues}
            k={k}
          />
          <ReconciliationFilterBar {...view.filterBar} />
          {canFill && (
            <ReconciliationLegend {...view.legend} hasLocks={props.hasLocks} />
          )}
          {grid}
          <SheetTabsBar
            sheets={view.sheets.map(({ key, label }) => ({
              id: key,
              name: label,
            }))}
            activeSheetId={view.sheet}
            stats={stats}
            onSelectSheet={view.selectSheet}
          />
        </div>
      )}
    </ReconciliationSheetGrid>
  );
};
ReconciliationWorkspace.displayName = "ReconciliationWorkspace";
