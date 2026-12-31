import * as React from "react";
import {
  SPREADSHEET_MAX_COLS,
  SPREADSHEET_MAX_ROWS,
  SPREADSHEET_MAX_SHEETS,
  downloadWorkbookFallback,
  importWorkbookFromFile,
  createDefaultSheet,
  type useSpreadsheetState,
} from "@/v2/core/spreadsheet-core";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import { useSpreadsheetPersonalMutations } from "../../api/useSpreadsheetPersonalQueries";
import { SPREADSHEET_STALE_CODE } from "../../api/spreadsheetPersonalApi.types";
import { notify } from "../../utils/notify";

type SpreadsheetState = ReturnType<typeof useSpreadsheetState>;

const safeFileName = (title: string) =>
  `${(title || "Bang-tinh-ca-nhan").replace(/[\\/:*?"<>|]/g, "_")}.xlsx`;

export interface WorkbookSaveSync {
  baseUpdatedAt: string | null;
  setBaseUpdatedAt: (value: string | null) => void;
  refresh: () => unknown;
}

const isStaleWriteError = (error: unknown) => {
  const res = (error as { response?: { status?: number; data?: unknown } })
    ?.response;
  return (
    res?.status === 409 &&
    (res.data as { code?: string } | undefined)?.code === SPREADSHEET_STALE_CODE
  );
};

/** Lưu lên server, tạo mới, nhập và xuất file Excel cho workbook đang mở. */
export function useWorkbookFileActions(
  state: SpreadsheetState,
  sync?: WorkbookSaveSync,
) {
  const { t } = useV2Translation();
  const { createMutation, updateMutation } = useSpreadsheetPersonalMutations();
  const [isExporting, setIsExporting] = React.useState(false);
  const [saveConflict, setSaveConflict] = React.useState(false);
  const untitled = t("v2.spreadsheet.page.untitled", "Bảng tính chưa đặt tên");

  /** `overwrite`: bỏ kiểm tra mốc server (người dùng đã chọn ghi đè). */
  const handleSave = React.useCallback(
    async (overwrite = false) => {
      try {
        const payload = {
          title: state.title.trim() || untitled,
          activeSheetId: state.activeSheetId,
          sheets: state.sheets,
        };
        const expected = overwrite ? undefined : sync?.baseUpdatedAt;
        const saved = state.workbookId
          ? await updateMutation.mutateAsync({
              id: state.workbookId,
              payload: expected
                ? { ...payload, expectedUpdatedAt: expected }
                : payload,
            })
          : await createMutation.mutateAsync(payload);
        if (!state.workbookId) state.setWorkbookId(saved.id);
        if (saved?.updatedAt) sync?.setBaseUpdatedAt(saved.updatedAt);
        state.markSaved();
        setSaveConflict(false);
        notify.success(
          t("v2.spreadsheet.toast.savedSuccess", "Đã lưu bảng tính cá nhân"),
        );
      } catch (error) {
        if (isStaleWriteError(error)) {
          setSaveConflict(true);
          sync?.refresh();
          return;
        }
        notify.error(
          t("v2.spreadsheet.toast.saveFailed", "Lưu bảng tính thất bại"),
        );
      }
    },
    [createMutation, state, sync, t, untitled, updateMutation],
  );

  const handleExportExcel = React.useCallback(async () => {
    setIsExporting(true);
    const done = () =>
      notify.success(
        t("v2.spreadsheet.toast.exportedSuccess", "Đã xuất file Excel (.xlsx)"),
      );
    try {
      const blob = await spreadsheetPersonalApi.exportWorkbookBlob(
        state.title,
        state.sheets,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeFileName(state.title);
      a.click();
      URL.revokeObjectURL(url);
      done();
    } catch {
      downloadWorkbookFallback(state.title, state.sheets);
      done();
    } finally {
      setIsExporting(false);
    }
  }, [state.sheets, state.title, t]);

  const handleImportFile = React.useCallback(
    async (file: File) => {
      try {
        const imported = await importWorkbookFromFile(file);
        state.loadWorkbook({
          id: null,
          title: imported.title,
          sheets: imported.sheets,
          activeSheetId: imported.sheets[0].id,
          dirty: true,
        });
        notify.success(
          t("v2.spreadsheet.toast.importedSuccess", "Đã nhập dữ liệu từ file"),
        );
        const { rows, cols, sheets } = imported.dropped;
        if (rows || cols || sheets) {
          notify.warning(
            t("v2.spreadsheet.toast.importTruncated", { rows, cols, sheets }),
            {
              description: t("v2.spreadsheet.toast.importLimits", {
                maxRows: SPREADSHEET_MAX_ROWS.toLocaleString("vi-VN"),
                maxCols: SPREADSHEET_MAX_COLS,
                maxSheets: SPREADSHEET_MAX_SHEETS,
              }),
              duration: 15_000,
            },
          );
        }
      } catch {
        notify.error(
          t(
            "v2.spreadsheet.toast.importFailed",
            "Không đọc được file Excel/CSV",
          ),
        );
      }
    },
    [state, t],
  );

  /** Workbook trống mới: id về null nên `?id=` bị xóa và nháp được ghi đè. */
  const handleNewWorkbook = React.useCallback(() => {
    const fresh = createDefaultSheet(1);
    state.loadWorkbook({
      id: null,
      title: untitled,
      sheets: [fresh],
      activeSheetId: fresh.id,
    });
  }, [state, untitled]);

  return {
    isSaving: createMutation.isPending || updateMutation.isPending,
    isExporting,
    handleSave,
    saveConflict,
    closeSaveConflict: () => setSaveConflict(false),
    handleExportExcel,
    handleImportFile,
    handleNewWorkbook,
  };
}
