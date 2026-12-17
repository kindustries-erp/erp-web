import * as React from "react";
import { V2Button, V2ConfirmModal, V2Text } from "@/v2/shared/components";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { SpreadsheetPersonalDetail } from "../../api/spreadsheetPersonalApi.types";

export interface WorkbookSyncNoticesProps {
  /** Bản mới hơn trên server khi tab này còn thay đổi chưa lưu. */
  staleDetail: SpreadsheetPersonalDetail | null;
  onLoadStale: (detail: SpreadsheetPersonalDetail) => void;
  onKeepMine: () => void;
  /** Lưu bị từ chối vì server đã có bản mới hơn (409). */
  saveConflict: boolean;
  onOverwrite: () => void;
  onCloseConflict: () => void;
}

/** Banner "có bản mới hơn" và hộp hỏi ghi đè khi lưu xung đột với tab/phiên khác. */
export const WorkbookSyncNotices: React.FC<WorkbookSyncNoticesProps> = ({
  staleDetail,
  onLoadStale,
  onKeepMine,
  saveConflict,
  onOverwrite,
  onCloseConflict,
}) => {
  const { t } = useV2Translation();
  return (
    <>
      {staleDetail && (
        <V2AlertBanner
          tone={V2AlertBannerTone.WARNING}
          className="mx-1.5 justify-between gap-2 rounded-lg px-3 py-1.5"
          data-testid="spreadsheet-stale-banner"
        >
          <V2Text variant="body-sm" className="flex-1 text-inherit">
            {t(
              "v2.spreadsheetPersonal.sync.staleMessage",
              "Bảng tính đã được lưu ở tab hoặc thiết bị khác. Bản đang mở có thay đổi chưa lưu.",
            )}
          </V2Text>
          <V2Button
            size="xs"
            variant="outline"
            onClick={() => onLoadStale(staleDetail)}
          >
            {t("v2.spreadsheetPersonal.sync.loadLatest", "Tải bản mới")}
          </V2Button>
          <V2Button size="xs" variant="ghost" onClick={onKeepMine}>
            {t("v2.spreadsheetPersonal.sync.keepMine", "Giữ bản của tôi")}
          </V2Button>
        </V2AlertBanner>
      )}
      <V2ConfirmModal
        open={saveConflict}
        title={t("v2.spreadsheetPersonal.sync.conflictTitle", "Có bản mới hơn")}
        message={t(
          "v2.spreadsheetPersonal.sync.conflictMessage",
          "Bảng tính đã được lưu ở nơi khác sau khi bạn mở. Ghi đè sẽ thay bản đó bằng bản đang mở. Chọn Hủy để xem lại và dùng nút Tải bản mới.",
        )}
        confirmLabel={t("v2.spreadsheetPersonal.sync.overwrite", "Ghi đè")}
        cancelLabel={t("v2.spreadsheetPersonal.sync.cancel", "Hủy")}
        onConfirm={onOverwrite}
        onCancel={onCloseConflict}
        onOpenChange={(open) => !open && onCloseConflict()}
      />
    </>
  );
};
