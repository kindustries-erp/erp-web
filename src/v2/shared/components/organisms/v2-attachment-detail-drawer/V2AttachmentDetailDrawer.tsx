import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { DrawerRow } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatFileSize,
  formatMimeTypeLabel,
} from "../v2-attachments-panel/V2AttachmentsPanel.helper";
import { V2FilePreviewPanel } from "../v2-file-preview-panel";
import { V2StandardDrawer } from "../v2-standard-drawer";
import type { V2AttachmentDetailDrawerProps } from "./V2AttachmentDetailDrawer.type";
import "../v2-attachments-panel/v2AttachmentsPanel.locale";

/** Drawer chi tiết tài liệu dùng chung: metadata (DrawerSection/DrawerRow) + V2FilePreviewPanel */
export const V2AttachmentDetailDrawer: React.FC<
  V2AttachmentDetailDrawerProps
> = ({
  open,
  onClose,
  file,
  previewFile,
  loading = false,
  previewLoading = false,
  previewError = null,
  onDownload,
  baseZIndex,
}) => {
  const { t, locale } = useV2Translation();
  const fmt = (v?: string | null) =>
    v ? new Date(v).toLocaleString(locale === "en" ? "en-US" : "vi-VN") : "—";

  const actions = React.useMemo(() => {
    const list = [
      {
        label: t("v2.common.close", "Đóng"),
        onClick: onClose,
        variant: "outline" as const,
      },
    ];
    if (onDownload) {
      list.push({
        label: t("v2.attachmentsPanel.download", "Tải xuống"),
        onClick: onDownload,
        variant: "outline" as const,
      });
    }
    return list;
  }, [onClose, onDownload, t]);

  const detailSection = file ? (
    <DrawerSection
      title={t("v2.attachmentsPanel.detail.title", "Chi tiết tài liệu")}
    >
      <div className="flex flex-col gap-2">
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.fileName", "Tên tệp")}
          value={file.fileName}
          copyable
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.fileSize", "Dung lượng")}
          value={formatFileSize(file.fileSize)}
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.mimeType", "Định dạng")}
          value={formatMimeTypeLabel(file.mimeType, t)}
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.category", "Loại")}
          value={t(
            `v2.attachmentsPanel.categories.${file.category}`,
            file.category,
          )}
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.origin", "Nguồn")}
          value={t(`v2.attachmentsPanel.origins.${file.origin}`, file.origin)}
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.createdBy", "Người tải lên")}
          value={
            file.createdBy
              ? file.createdByName || file.createdBy
              : t("v2.attachmentsPanel.detail.systemUploader", "Hệ thống")
          }
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.createdAt", "Ngày tải lên")}
          value={fmt(file.createdAt)}
        />
        <DrawerRow
          label={t("v2.attachmentsPanel.detail.owner", "Chứng từ sở hữu")}
          value={`${t(`v2.attachmentsPanel.owners.${file.ownerType}`, file.ownerType)} · ${file.ownerLabel || file.ownerId}`}
          copyText={file.ownerId}
          copyable
        />
        {file.isDeleted && (
          <DrawerRow
            label={t("v2.attachmentsPanel.detail.deletedAt", "Ngày xóa")}
            value={fmt(file.deletedAt)}
          />
        )}
      </div>
      {file.isDeleted && (
        <V2Text variant="caption" className="mt-2 block text-muted-fg">
          {t(
            "v2.attachmentsPanel.detail.deletedHint",
            "Tệp đã xóa mềm. Xem trước vẫn dùng được cho đến khi xóa vĩnh viễn.",
          )}
        </V2Text>
      )}
    </DrawerSection>
  ) : null;

  const previewSection = file ? (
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
        loading={previewLoading}
        error={previewError}
        onDownload={onDownload}
        height="100%"
        className="min-h-[420px] flex-1"
      />
    </DrawerSection>
  ) : null;

  return (
    <V2StandardDrawer
      id={`v2-attachment-detail-${file?.id ?? "empty"}`}
      open={open}
      mode="view"
      onClose={onClose}
      title={t("v2.attachmentsPanel.detail.title", "Chi tiết tài liệu")}
      subtitle={file?.fileName}
      layout="2-columns"
      size="xl"
      fillHeight
      baseZIndex={baseZIndex}
      loading={loading}
      actions={actions}
      leftPanel={previewSection}
      rightPanel={detailSection}
    />
  );
};
V2AttachmentDetailDrawer.displayName = "V2AttachmentDetailDrawer";
