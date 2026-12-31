import * as React from "react";
import { Copy, FileSpreadsheet, Trash2 } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2ConfirmModal,
  V2DrawerSize,
  V2EmptyState,
  V2SearchInput,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { SpreadsheetPersonalDetail } from "../../api/spreadsheetPersonalApi.types";
import { useSavedSpreadsheetsDrawer } from "./SavedSpreadsheetsDrawer.hook";
import {
  SpreadsheetToolbarButton,
  SPREADSHEET_TONE as TONE,
} from "@/v2/core/spreadsheet-core";
import { cn } from "@/v2/shared/utils/cn";

export interface SavedSpreadsheetsDrawerProps {
  open: boolean;
  activeWorkbookId?: string | null;
  onClose: () => void;
  onSelectWorkbook: (detail: SpreadsheetPersonalDetail) => void;
}

export const SavedSpreadsheetsDrawer: React.FC<
  SavedSpreadsheetsDrawerProps
> = ({ open, activeWorkbookId, onClose, onSelectWorkbook }) => {
  const { t } = useV2Translation();
  const state = useSavedSpreadsheetsDrawer({
    open,
    onSelectWorkbook,
    onClose,
  });

  return (
    <>
      <V2StandardDrawer
        open={open}
        onClose={onClose}
        title={t(
          "v2.spreadsheetPersonal.drawer.title",
          "Bảng tính cá nhân đã lưu",
        )}
        size={V2DrawerSize.SM}
      >
        <div className="space-y-4">
          <V2SearchInput
            className="sm:w-full"
            value={state.search}
            onChange={state.setSearch}
            placeholder={t(
              "v2.spreadsheet.drawer.searchPlaceholder",
              "Tìm theo tên bảng tính...",
            )}
          />

          {!state.isLoading && state.items.length === 0 ? (
            <V2EmptyState
              title={t(
                "v2.spreadsheet.drawer.empty",
                "Chưa có bảng tính nào được lưu",
              )}
              icon={
                <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
              }
            />
          ) : (
            <div className="space-y-2">
              {state.items.map((item) => {
                const isCurrent = item.id === activeWorkbookId;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 transition-colors",
                      TONE.hoverBorder,
                    )}
                  >
                    <V2Button
                      type="button"
                      variant="ghost"
                      disabled={state.loadingId === item.id}
                      onClick={() => void state.handleOpenItem(item.id)}
                      className="h-auto min-w-0 flex-1 flex-col items-start gap-0 p-0 text-left font-normal hover:bg-transparent"
                    >
                      <div className="flex items-center gap-2">
                        <V2Text
                          as="span"
                          variant="body-sm"
                          weight="semibold"
                          className="truncate"
                        >
                          {item.title}
                        </V2Text>
                        {isCurrent && (
                          <V2Badge variant="secondary">
                            {t("v2.spreadsheet.drawer.currentBadge")}
                          </V2Badge>
                        )}
                      </div>
                      <V2Text
                        as="span"
                        variant="caption"
                        className="text-muted-foreground mt-0.5"
                      >
                        {t("v2.spreadsheet.drawer.sheetsCount", {
                          count: item.sheetCount,
                        })}{" "}
                        · {new Date(item.updatedAt).toLocaleString("vi-VN")}
                      </V2Text>
                    </V2Button>

                    <div className="flex items-center gap-1 shrink-0">
                      <SpreadsheetToolbarButton
                        label={t("v2.spreadsheet.action.duplicate", "Nhân bản")}
                        icon={<Copy className="h-3.5 w-3.5" />}
                        onClick={() => void state.handleDuplicate(item.id)}
                        className="h-8 w-8 shrink-0 p-0"
                      />
                      <SpreadsheetToolbarButton
                        label={t("v2.spreadsheet.action.delete", "Xóa")}
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                        onClick={() => state.setDeleteTarget(item)}
                        className="h-8 w-8 shrink-0 p-0 text-destructive"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </V2StandardDrawer>

      <V2ConfirmModal
        open={Boolean(state.deleteTarget)}
        title={t("v2.spreadsheet.drawer.deleteTitle", "Xóa bảng tính")}
        message={
          state.deleteTarget
            ? `${t("v2.spreadsheet.drawer.deleteMessage", "Bảng tính sẽ được chuyển vào thùng rác. Bạn có chắc muốn xóa?")} "${state.deleteTarget.title}"`
            : ""
        }
        variant="danger"
        isLoading={state.isDeleting}
        onConfirm={() => void state.handleConfirmDelete()}
        onCancel={() => state.setDeleteTarget(null)}
        onOpenChange={(isOpen) => !isOpen && state.setDeleteTarget(null)}
      />
    </>
  );
};
