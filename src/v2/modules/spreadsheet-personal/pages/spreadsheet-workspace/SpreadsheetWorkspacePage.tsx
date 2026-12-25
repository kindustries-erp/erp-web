import * as React from "react";
import toast from "react-hot-toast";
import { V2PageLayout, V2PersonalScopeGate } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  SheetTabsBar,
  SpreadsheetContextMenu,
  SpreadsheetFindReplacePanel,
  SpreadsheetGrid,
  SpreadsheetMergeConfirm,
  SpreadsheetNoteEditor,
  createDefaultSheet,
  useSpreadsheetContextMenu,
} from "@/v2/core/spreadsheet-core";
import { SavedSpreadsheetsDrawer } from "../../drawers/saved-spreadsheets-drawer";
import { useSpreadsheetWorkspacePage } from "./SpreadsheetWorkspacePage.hook";
import { WorkbookSyncNotices } from "./WorkbookSyncNotices";
import { WorkspaceCommandBar } from "./WorkspaceCommandBar";

export interface SpreadsheetWorkspacePageProps {
  /** Chỉ số tab ERP (shell truyền vào) để tách nháp của từng tab. */
  instanceIndex?: number;
}

const SpreadsheetWorkspaceContent: React.FC<SpreadsheetWorkspacePageProps> = ({
  instanceIndex,
}) => {
  const { t } = useV2Translation();
  const ws = useSpreadsheetWorkspacePage(instanceIndex);
  const menu = useSpreadsheetContextMenu({
    ...ws,
    onPasteBlocked: () => toast.error(t("v2.spreadsheet.toast.pasteBlocked")),
  });

  return (
    <V2PageLayout
      title={t("v2.spreadsheetPersonal.page.title")}
      hideHeader
      className="relative min-h-[480px] space-y-0 px-0 py-1.5 sm:space-y-0 sm:px-0"
      contentClassName="gap-1.5 pb-0"
    >
      <WorkspaceCommandBar ws={ws} />
      <WorkbookSyncNotices
        staleDetail={ws.sync.staleDetail}
        onLoadStale={ws.sync.loadDetail}
        onKeepMine={ws.sync.dismissStale}
        saveConflict={ws.saveConflict}
        onOverwrite={() => void ws.handleSave(true)}
        onCloseConflict={ws.closeSaveConflict}
      />
      <SpreadsheetFindReplacePanel find={ws.edit.find} />

      <SpreadsheetGrid
        sheet={ws.activeSheet}
        evalMap={ws.activeEvalMap}
        visibleRows={ws.visibleRows}
        selection={ws.selection}
        editingAddr={ws.editingAddr}
        editingSource={ws.editingSource}
        editingMode={ws.editingMode}
        editingValue={ws.editingValue}
        caretPos={ws.caretPos}
        onSelect={ws.setSelection}
        onStartEdit={ws.handleStartEdit}
        onCommitEdit={ws.handleCommitEdit}
        onCancelEdit={ws.handleCancelEdit}
        onChangeEditingValue={ws.setEditingValue}
        onCaretChange={ws.setCaretPos}
        onFillDown={ws.fillDown}
        onFillRight={ws.fillRight}
        onFillRange={ws.edit.fillRange}
        onAutoSum={ws.autoSum}
        onInsertToday={ws.insertToday}
        onToggleBold={() => ws.applyStyle({ bold: !ws.activeCellStyle?.bold })}
        onToggleItalic={() =>
          ws.applyStyle({ italic: !ws.activeCellStyle?.italic })
        }
        onToggleUnderline={() =>
          ws.applyStyle({ underline: !ws.activeCellStyle?.underline })
        }
        onToggleStrike={() =>
          ws.applyStyle({ strike: !ws.activeCellStyle?.strike })
        }
        onApplyFormat={(format) => ws.applyStyle({ format })}
        onToggleFilter={ws.toggleAutoFilter}
        onOpenFind={ws.edit.find.openPanel}
        onClearRange={ws.handleClearRange}
        onResizeCol={(col, width) =>
          ws.updateActiveSheet((s) => ({
            ...s,
            colWidths: { ...s.colWidths, [String(col)]: width },
          }))
        }
        onMoveRows={ws.edit.structure.moveRows}
        onMoveCols={ws.edit.structure.moveCols}
        onHideRows={ws.edit.visibility.hideRows}
        onUnhideRows={ws.edit.visibility.unhideRows}
        onHideCols={ws.edit.visibility.hideCols}
        onUnhideCols={ws.edit.visibility.unhideCols}
        onUnhideAt={ws.edit.visibility.unhideBlockAt}
        onDeleteRows={ws.edit.structure.deleteRows}
        onDeleteCols={ws.edit.structure.deleteCols}
        onInsertRows={ws.edit.structure.insertRowsAbove}
        onInsertCols={ws.edit.structure.insertColsLeft}
        onEditNote={ws.edit.note.openEditor}
        onApplyFilter={ws.setColumnFilter}
        onSort={ws.sortColumn}
        onCopyText={ws.clipboard.buildTsvFromSelection}
        onCutDone={ws.handleClearRange}
        onPasteText={ws.clipboard.pasteTsvText}
        onPasteValues={ws.clipboard.pasteValuesText}
        onOpenContextMenu={menu.open}
        onUndo={ws.undo}
        onRedo={ws.redo}
        onSave={() => void ws.handleSave()}
      />

      <SpreadsheetContextMenu menu={menu} />
      <SpreadsheetMergeConfirm
        open={ws.edit.merge.confirmOpen}
        onConfirm={ws.edit.merge.confirmMerge}
        onCancel={ws.edit.merge.cancelMerge}
      />
      <SpreadsheetNoteEditor
        addr={ws.edit.note.editorAddr}
        initialNote={ws.edit.note.editorNote}
        onSave={ws.edit.note.saveNote}
        onClose={ws.edit.note.closeEditor}
      />

      <SheetTabsBar
        sheets={ws.sheets}
        activeSheetId={ws.activeSheet.id}
        stats={ws.stats}
        onSelectSheet={ws.setActiveSheetId}
        onAddSheet={() => {
          const next = createDefaultSheet(ws.sheets.length + 1);
          ws.commitSheets((prev) => [...prev, next]);
          ws.setActiveSheetId(next.id);
        }}
        onRenameSheet={(id, name) =>
          ws.commitSheets((prev) =>
            prev.map((s) => (s.id === id ? { ...s, name } : s)),
          )
        }
        onRemoveSheet={(id) => {
          if (ws.sheets.length <= 1) return;
          const remaining = ws.sheets.filter((s) => s.id !== id);
          ws.commitSheets(() => remaining);
          if (ws.activeSheetId === id) ws.setActiveSheetId(remaining[0].id);
        }}
      />

      <SavedSpreadsheetsDrawer
        open={ws.drawerOpen}
        activeWorkbookId={ws.workbookId}
        onClose={() => ws.setDrawerOpen(false)}
        onSelectWorkbook={ws.sync.loadDetail}
      />
    </V2PageLayout>
  );
};

export const SpreadsheetWorkspacePage: React.FC<
  SpreadsheetWorkspacePageProps
> = ({ instanceIndex }) => (
  <V2PersonalScopeGate>
    <SpreadsheetWorkspaceContent instanceIndex={instanceIndex} />
  </V2PersonalScopeGate>
);
SpreadsheetWorkspacePage.displayName = "SpreadsheetWorkspacePage";
