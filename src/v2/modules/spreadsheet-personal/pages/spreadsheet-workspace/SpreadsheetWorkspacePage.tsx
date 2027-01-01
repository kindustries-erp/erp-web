import * as React from "react";
import { V2PageLayout, V2PersonalScopeGate } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  SheetTabsBar,
  SpreadsheetContextMenu,
  SpreadsheetFindReplacePanel,
  SpreadsheetMergeConfirm,
  SpreadsheetNoteEditor,
  SpreadsheetPivotPanel,
  SpreadsheetPivotRangePicker,
  SpreadsheetPivotRemoveConfirm,
  createDefaultSheet,
  useSpreadsheetContextMenu,
} from "@/v2/core/spreadsheet-core";
import { SavedSpreadsheetsDrawer } from "../../drawers/saved-spreadsheets-drawer";
import { useSpreadsheetWorkspacePage } from "./SpreadsheetWorkspacePage.hook";
import { WorkbookSyncNotices } from "./WorkbookSyncNotices";
import { WorkspaceCommandBar } from "./WorkspaceCommandBar";
import { WorkspaceGrid } from "./WorkspaceGrid";
import { notify } from "../../utils/notify";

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
    onPasteBlocked: () => notify.error(t("v2.spreadsheet.toast.pasteBlocked")),
  });

  // Đang quét vùng thì nhường chỗ cho hộp chọn vùng.
  const panelConfig =
    ws.pivot.panelOpen && !ws.pivot.range.picking ? ws.pivot.config : null;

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

      <div className="relative flex min-h-0 flex-1 gap-1.5">
        <WorkspaceGrid ws={ws} onOpenContextMenu={menu.open} />
        {panelConfig && ws.pivot.result && (
          <SpreadsheetPivotPanel
            config={panelConfig}
            result={ws.pivot.result}
            range={ws.pivot.range}
            onChange={ws.pivot.update}
            onHide={() => ws.pivot.setPanelOpen(false)}
            onDetach={ws.pivot.detach}
          />
        )}
        {ws.pivot.range.picking && (
          <SpreadsheetPivotRangePicker
            picking={ws.pivot.range.picking}
            onConfirm={ws.pivot.range.confirmPick}
            onCancel={ws.pivot.range.cancelPick}
          />
        )}
      </div>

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

      <SpreadsheetPivotRemoveConfirm
        removing={ws.pivot.removing}
        onConfirm={ws.pivot.confirmRemove}
        onCancel={ws.pivot.cancelRemove}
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
        onRemoveSheet={ws.pivot.removeSheet}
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
