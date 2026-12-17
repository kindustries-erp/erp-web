import * as React from "react";
import { DrawerRow } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2FilePreviewPanel,
  V2StandardDrawer,
  formatFileSize,
  formatMimeTypeLabel,
  type V2FilePreviewFile,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface CalendarPendingFileDetailDrawerProps {
  target: { file: File; url: string } | null;
  onClose: () => void;
}

/** Drawer xem trước và thông tin cơ bản cho tệp đính kèm chờ tải lên */
export const CalendarPendingFileDetailDrawer: React.FC<
  CalendarPendingFileDetailDrawerProps
> = ({ target, onClose }) => {
  const { t } = useV2Translation();

  const previewFile: V2FilePreviewFile | null = target
    ? {
        name: target.file.name,
        mimeType: target.file.type || undefined,
        url: target.url,
        fetchBlob: async () => target.file,
      }
    : null;

  return (
    <V2StandardDrawer
      id="calendar-pending-file-detail"
      open={Boolean(target)}
      mode="view"
      onClose={onClose}
      title={t(
        "v2.calendarEvents.form.pendingFilePreviewTitle",
        "Chi tiết tệp đính kèm",
      )}
      subtitle={target?.file.name}
      layout="2-columns"
      size="xl"
      fillHeight
      baseZIndex={600}
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          onClick: onClose,
          variant: "outline",
        },
      ]}
      leftPanel={
        target ? (
          <DrawerSection
            title={t(
              "v2.attachmentsPanel.detail.previewSection",
              "Xem trước tài liệu",
            )}
            fillHeight
            collapsible={false}
            bodyClassName="flex flex-1 min-h-0 flex-col"
          >
            <V2FilePreviewPanel
              file={previewFile}
              height="100%"
              className="min-h-[420px] flex-1"
            />
          </DrawerSection>
        ) : null
      }
      rightPanel={
        target ? (
          <DrawerSection
            title={t(
              "v2.calendarEvents.form.pendingFilePreviewTitle",
              "Chi tiết tệp đính kèm",
            )}
          >
            <div className="flex flex-col gap-2">
              <DrawerRow
                label={t("v2.calendarEvents.form.pendingFileName", "Tên tệp")}
                value={target.file.name}
                copyable
              />
              <DrawerRow
                label={t(
                  "v2.calendarEvents.form.pendingFileSize",
                  "Dung lượng",
                )}
                value={formatFileSize(target.file.size)}
              />
              <DrawerRow
                label={t("v2.calendarEvents.form.pendingFileType", "Định dạng")}
                value={formatMimeTypeLabel(target.file.type, t)}
              />
            </div>
          </DrawerSection>
        ) : null
      }
    />
  );
};
