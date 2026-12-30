import * as React from "react";
import { Info } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { cn } from "@/v2/shared/utils/cn";
import { V2AttachmentDetailDrawer } from "../v2-attachment-detail-drawer";
import { V2FilePreviewPanel } from "../v2-file-preview-panel";
import { V2AttachmentList } from "./V2AttachmentList";
import { V2AttachmentUploadSection } from "./V2AttachmentUploadSection";
import { useV2AttachmentsPanel } from "./V2AttachmentsPanel.hook";
import {
  V2AttachmentsVariant,
  type V2AttachmentsPanelProps,
} from "./V2AttachmentsPanel.type";
import "./v2AttachmentsPanel.locale";

/**
 * Panel tài liệu đính kèm của một owner:
 * - COMPACT: danh sách thu gọn + tải lên, bấm vào tệp mở Drawer chi tiết & xem trước
 * - PREVIEW: danh sách + tải lên bên trái, xem trước nội tuyến bên phải; khung hẹp thì xem trước tự xuống dòng
 */
export function V2AttachmentsPanel(props: V2AttachmentsPanelProps) {
  const {
    canEdit = false,
    drawerZIndex,
    variant = V2AttachmentsVariant.COMPACT,
    className,
  } = props;
  const s = useV2AttachmentsPanel(props);
  const { t, inlinePreview } = s;
  const isPreviewMode = variant === V2AttachmentsVariant.PREVIEW;

  const uploadSection = canEdit ? (
    <V2AttachmentUploadSection
      categories={s.categories}
      activeCategory={s.activeCategory}
      onCategoryChange={s.setCategory}
      policy={s.policy}
      uploading={s.uploading}
      onFilesSelected={s.onFilesSelected}
      maxFiles={props.maxFiles}
      currentCount={s.items.length}
      compact={props.compactUpload}
    />
  ) : null;

  const listSection = (
    <V2AttachmentList
      items={s.items}
      isLoading={s.query.isLoading}
      canEdit={canEdit}
      selectedId={isPreviewMode ? (inlinePreview.activeItem?.id ?? null) : null}
      onItemClick={(item) => {
        if (isPreviewMode) {
          inlinePreview.selectItem(item.id);
        } else {
          void s.openPreview(item);
        }
      }}
      onOpenDetail={(item) => void s.openPreview(item)}
      onDownload={(item) => void s.download(item)}
      onDeleteRequest={s.setDeleteTarget}
    />
  );

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {isPreviewMode ? (
        <div className="flex flex-wrap gap-3.5 items-stretch w-full min-h-[460px]">
          <div className="min-w-0 flex-[1_1_300px] flex flex-col justify-between p-3 rounded-xl border border-border bg-surface/50 gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <V2Text
                  as="span"
                  variant="body-sm"
                  weight="semibold"
                  className="text-foreground"
                >
                  {t("v2.attachmentsPanel.filesList", "Danh sách tệp")}
                </V2Text>
                <V2Text as="span" variant="caption" className="text-muted-fg">
                  {t("v2.attachmentsPanel.filesCount", "{{count}} tệp").replace(
                    "{{count}}",
                    String(s.items.length),
                  )}
                </V2Text>
              </div>
              {listSection}
            </div>
            {uploadSection}
          </div>

          <div className="min-w-0 flex-[2_1_480px] flex flex-col gap-2 rounded-xl border border-border bg-surface/30 p-3">
            {inlinePreview.activeItem && (
              <div className="flex justify-end">
                <V2Button
                  type="button"
                  size="sm"
                  variant="outline"
                  leftIcon={<Info className="h-3.5 w-3.5" />}
                  onClick={() => void s.openPreview(inlinePreview.activeItem!)}
                >
                  {t("v2.attachmentsPanel.viewDetail", "Xem chi tiết")}
                </V2Button>
              </div>
            )}
            <V2FilePreviewPanel
              file={inlinePreview.inlineFile}
              loading={inlinePreview.inlineLoading}
              error={inlinePreview.inlineError}
              onDownload={
                inlinePreview.activeItem
                  ? () => void s.download(inlinePreview.activeItem!)
                  : undefined
              }
              className="flex-1 min-h-[400px]"
            />
          </div>
        </div>
      ) : (
        <>
          {uploadSection}
          {listSection}
        </>
      )}

      <V2AttachmentDetailDrawer
        open={Boolean(s.preview)}
        onClose={() => s.setPreview(null)}
        file={s.preview?.item ?? null}
        previewFile={s.preview?.file ?? null}
        previewLoading={s.preview?.loading ?? false}
        previewError={s.preview?.error ?? null}
        onDownload={
          s.preview?.item ? () => void s.download(s.preview!.item) : undefined
        }
        baseZIndex={drawerZIndex}
      />

      <V2ConfirmModal
        open={Boolean(s.deleteTarget)}
        title={t("v2.attachmentsPanel.deleteTitle", "Xác nhận xóa")}
        message={`${t("v2.attachmentsPanel.deleteMessage", "Xóa tài liệu này?")} ${s.deleteTarget?.fileName ?? ""}`}
        confirmLabel={t("v2.attachmentsPanel.delete", "Xóa")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        variant="danger"
        isLoading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setDeleteTarget(null)}
        onOpenChange={(open) => !open && s.setDeleteTarget(null)}
      />
    </div>
  );
}
