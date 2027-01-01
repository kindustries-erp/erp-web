import * as React from "react";
import {
  SPREADSHEET_MAX_COLS,
  SPREADSHEET_MAX_ROWS,
  FormulaBar,
  SpreadsheetEditingSource,
  SpreadsheetToolbar,
  SpreadsheetCommandBar,
  SpreadsheetCrosshairToggle,
  SpreadsheetDownloadMenu,
} from "@/v2/core/spreadsheet-core";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import type { useSpreadsheetWorkspacePage } from "./SpreadsheetWorkspacePage.hook";
import { WorkbookFileMenu } from "./WorkbookFileMenu";
import { WorkbookTitleGroup } from "./WorkbookTitleGroup";

type Workspace = ReturnType<typeof useSpreadsheetWorkspacePage>;

/** Ghép tên, toolbar, menu Tệp và thanh công thức vào một khối lệnh 2 × 44px. */
export const WorkspaceCommandBar: React.FC<{ ws: Workspace }> = ({ ws }) => {
  const filterRow = ws.activeSheet.filterRow;
  return (
    <SpreadsheetCommandBar
      start={
        <WorkbookTitleGroup
          title={ws.title}
          isDirty={ws.isDirty}
          onTitleChange={ws.setTitle}
        />
      }
      toolbar={
        <div className="flex items-center gap-0.5">
          <SpreadsheetToolbar
            activeStyle={ws.activeCellStyle}
            canUndo={ws.canUndo}
            canRedo={ws.canRedo}
            hasFilter={filterRow !== undefined && filterRow !== null}
            freezeRow={ws.activeSheet.freezeRow}
            freezeCol={ws.activeSheet.freezeCol}
            onUndo={ws.undo}
            onRedo={ws.redo}
            onApplyStyle={ws.applyStyle}
            onApplyBorder={ws.applyBorder}
            onClearFormat={ws.clearFormat}
            onToggleFilter={ws.toggleAutoFilter}
            onFreeze={ws.setFreeze}
            onSortAsc={() => ws.sortColumn(ws.selection.start.col, "asc")}
            onSortDesc={() => ws.sortColumn(ws.selection.start.col, "desc")}
            hasMerge={ws.edit.merge.hasMerge}
            canMerge={ws.edit.merge.canMerge}
            onToggleMerge={ws.edit.merge.toggleMerge}
            isPivot={ws.isLocked}
            pivotPanelOpen={ws.pivot.panelOpen}
            onPivot={() =>
              ws.isLocked
                ? ws.pivot.setPanelOpen(!ws.pivot.panelOpen)
                : ws.pivot.create()
            }
            onAddRow={() =>
              ws.updateActiveSheet((s) => ({
                ...s,
                rowCount: Math.min(SPREADSHEET_MAX_ROWS, s.rowCount + 10),
              }))
            }
            onAddCol={() =>
              ws.updateActiveSheet((s) => ({
                ...s,
                colCount: Math.min(SPREADSHEET_MAX_COLS, s.colCount + 5),
              }))
            }
          />
          <SpreadsheetCrosshairToggle />
        </div>
      }
      end={
        <WorkbookFileMenu
          isSaving={ws.isSaving}
          onNew={ws.handleNewWorkbook}
          onOpenDrawer={() => ws.setDrawerOpen(true)}
          onImportFile={(file) => void ws.handleImportFile(file)}
          download={
            <SpreadsheetDownloadMenu
              className="h-8"
              title={ws.title}
              activeSheetName={ws.activeSheet.name}
              getSource={() => ({
                sheets: ws.sheets,
                activeSheetId: ws.activeSheet.id,
              })}
              exportExcel={spreadsheetPersonalApi.exportWorkbookBlob}
            />
          }
          onSave={() => void ws.handleSave()}
        />
      }
      formula={
        <FormulaBar
          selectionRef={ws.selectionRef}
          value={ws.formulaInputValue}
          caretPos={ws.caretPos}
          onChange={(val) => {
            if (ws.editingAddr !== ws.activeAddr) {
              ws.handleStartEdit(
                ws.activeAddr,
                val,
                SpreadsheetEditingSource.BAR,
              );
            } else {
              ws.setEditingValue(val);
            }
          }}
          onCaretChange={ws.setCaretPos}
          onCommit={ws.handleCommitFromBar}
          onCancel={ws.handleCancelEdit}
          pointOrigin={ws.selection.start}
          pointBounds={ws.activeSheet}
        />
      }
    />
  );
};
