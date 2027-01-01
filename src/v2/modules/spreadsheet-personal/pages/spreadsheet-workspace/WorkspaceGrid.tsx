import * as React from "react";
import {
  SpreadsheetGrid,
  type SpreadsheetGridProps,
} from "@/v2/core/spreadsheet-core";
import type { useSpreadsheetWorkspacePage } from "./SpreadsheetWorkspacePage.hook";

export interface WorkspaceGridProps {
  ws: ReturnType<typeof useSpreadsheetWorkspacePage>;
  onOpenContextMenu: SpreadsheetGridProps["onOpenContextMenu"];
}

/** Lưới của bảng tính đang mở: nối mọi thao tác trên ô với trạng thái của trang. */
export const WorkspaceGrid: React.FC<WorkspaceGridProps> = ({
  ws,
  onOpenContextMenu,
}) => (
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
    onResizeCol={ws.resizeCol}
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
    onStepSheet={ws.stepSheet}
    onApplyFilter={ws.setColumnFilter}
    onSort={ws.sortColumn}
    onCopyText={ws.clipboard.buildTsvFromSelection}
    onCutDone={ws.handleClearRange}
    onPasteText={ws.clipboard.pasteTsvText}
    onPasteValues={ws.clipboard.pasteValuesText}
    onOpenContextMenu={onOpenContextMenu}
    onCellDoubleClick={ws.isLocked ? ws.pivot.drill : undefined}
    groupToggleAt={ws.isLocked ? ws.pivot.toggleAt : undefined}
    onToggleGroup={ws.pivot.toggleGroup}
    onUndo={ws.undo}
    onRedo={ws.redo}
    onSave={() => void ws.handleSave()}
  />
);
WorkspaceGrid.displayName = "WorkspaceGrid";
