import * as React from "react";
import {
  closeOpenParens,
  formatCellAddress,
  formatSelectionRef,
  useSheetSwitch,
  useSpreadsheetClipboard,
  useSpreadsheetDraft,
  useSpreadsheetState,
  useSpreadsheetEditOps,
  useSpreadsheetPivotOps,
  SpreadsheetEditingSource,
  SpreadsheetEditMode,
} from "@/v2/core/spreadsheet-core";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { useSpreadsheetPersonalInitialDraft } from "./useSpreadsheetPersonalInitialDraft";
import { useWorkbookFileActions } from "./useWorkbookFileActions";
import { useWorkbookServerSync } from "./useWorkbookServerSync";
import { notify } from "../../utils/notify";

export function useSpreadsheetWorkspacePage(instanceIndex?: number) {
  const { t } = useV2Translation();
  const [urlId, setUrlId] = useV2UrlParam("id");
  const { storageKey, initialDraft } = useSpreadsheetPersonalInitialDraft(
    urlId,
    instanceIndex,
  );
  const onPivotLocked = React.useCallback(
    () => notify.warning(t("v2.spreadsheet.pivot.locked")),
    [t],
  );
  const state = useSpreadsheetState(initialDraft, { onPivotLocked });
  const pivot = useSpreadsheetPivotOps({
    ...state,
    detailName: t("v2.spreadsheet.pivot.detailName"),
    onNotice: (notice) =>
      notify.warning(t(`v2.spreadsheet.pivot.notice.${notice}`)),
  });
  const sync = useWorkbookServerSync({
    urlId,
    setUrlId,
    workbookId: state.workbookId,
    isDirty: state.isDirty,
    initialBaseUpdatedAt: initialDraft?.baseUpdatedAt ?? null,
    onLoaded: (d) => state.loadWorkbook(d),
  });
  const fileActions = useWorkbookFileActions(state, sync);
  const [editingAddr, setEditingAddr] = React.useState<string | null>(null);
  const [editingSource, setEditingSource] =
    React.useState<SpreadsheetEditingSource | null>(null);
  const [editingValue, setEditingValue] = React.useState("");
  const [editingMode, setEditingMode] = React.useState(
    SpreadsheetEditMode.EDIT,
  );
  const [caretPos, setCaretPos] = React.useState(0);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  useSpreadsheetDraft({
    storageKey,
    snapshot: {
      workbookId: state.workbookId,
      title: state.title,
      sheets: state.sheets,
      activeSheetId: state.activeSheetId,
      selection: state.selection,
      isDirty: state.isDirty,
      baseUpdatedAt: sync.baseUpdatedAt,
    },
    pending: editingAddr
      ? {
          sheetId: state.activeSheet.id,
          addr: editingAddr,
          value: editingValue,
        }
      : null,
    onWriteError: () => notify.error(t("v2.spreadsheet.toast.draftSaveFailed")),
  });

  const activeAddr = formatCellAddress(
    state.selection.start.row,
    state.selection.start.col,
  );
  const selectionRef = formatSelectionRef(state.selection);
  const activeCellRaw = state.activeSheet.cells[activeAddr]?.raw ?? "";
  const activeCellStyle = state.activeSheet.cells[activeAddr]?.style;

  const edit = useSpreadsheetEditOps(state);
  const sheetSwitch = useSheetSwitch({
    ...state,
    editing: editingAddr !== null,
  });
  const clipboard = useSpreadsheetClipboard({
    activeSheet: state.activeSheet,
    selection: state.selection,
    evalMap: state.activeEvalMap,
    updateActiveSheet: state.updateActiveSheet,
    onPasteNumericCount: (count) =>
      notify.success(
        t("v2.spreadsheet.toast.pastedNumbers", {
          count,
          defaultValue: `Đã dán dữ liệu và nhận dạng ${count} ô số`,
        }),
      ),
  });

  const handleStartEdit = React.useCallback(
    (
      addr: string,
      initialValue?: string,
      source: SpreadsheetEditingSource = SpreadsheetEditingSource.CELL,
    ) => {
      if (state.isLocked) {
        onPivotLocked();
        return;
      }
      const nextVal =
        initialValue !== undefined
          ? initialValue
          : (state.activeSheet.cells[addr]?.raw ?? "");
      setEditingAddr(addr);
      setEditingSource(source);
      setEditingMode(
        initialValue !== undefined
          ? SpreadsheetEditMode.ENTER
          : SpreadsheetEditMode.EDIT,
      );
      setEditingValue(nextVal);
      setCaretPos(nextVal.length);
    },
    [onPivotLocked, state.activeSheet.cells, state.isLocked],
  );

  const handleCommitEdit = React.useCallback(
    (addr: string, value: string, fillSelection?: boolean) => {
      const raw = closeOpenParens(value);
      if (fillSelection) edit.fillSelection(raw);
      else state.setCellValue(addr, raw);
      setEditingAddr(null);
      setEditingSource(null);
      setEditingValue("");
    },
    [edit, state],
  );

  /** Enter/Tab trên thanh fx: commit (nếu đang sửa) rồi di chuyển ô; Ctrl+Enter điền cả vùng chọn. */
  const handleCommitFromBar = React.useCallback(
    (dRow: number, dCol: number, fillSelection?: boolean) => {
      if (editingAddr)
        handleCommitEdit(editingAddr, editingValue, fillSelection);
      if (fillSelection) return;
      const { row, col } = state.selection.start;
      const next = {
        row: Math.max(0, Math.min(state.activeSheet.rowCount - 1, row + dRow)),
        col: Math.max(0, Math.min(state.activeSheet.colCount - 1, col + dCol)),
      };
      state.setSelection({ start: next, end: next });
    },
    [editingAddr, editingValue, handleCommitEdit, state],
  );

  return {
    ...state,
    ...sheetSwitch,
    activeAddr,
    selectionRef,
    formulaInputValue:
      editingAddr === activeAddr ? editingValue : activeCellRaw,
    activeCellStyle,
    editingAddr,
    editingSource,
    editingMode,
    editingValue,
    setEditingValue,
    caretPos,
    setCaretPos,
    drawerOpen,
    setDrawerOpen,
    ...fileActions,
    sync,
    clipboard,
    edit,
    pivot,
    handleStartEdit,
    handleCommitEdit,
    handleCommitFromBar,
    handleCancelEdit: () => {
      setEditingAddr(null);
      setEditingSource(null);
      setEditingValue("");
    },
    handleClearRange: edit.clearContents,
  };
}
