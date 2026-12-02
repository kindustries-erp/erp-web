import * as React from "react";
import { Download, Eye, Trash2 } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2FileUpload } from "@/v2/shared/components/molecules/v2-file-upload";
import { V2AttachmentDetailDrawer } from "../v2-attachment-detail-drawer";
import {
  formatFileSize,
  policyToUploadProps,
} from "./V2AttachmentsPanel.helper";
import { useV2AttachmentsPanel } from "./V2AttachmentsPanel.hook";
import type { V2AttachmentsPanelProps } from "./V2AttachmentsPanel.type";
import "./v2AttachmentsPanel.locale";

/** Panel tài liệu đính kèm của một owner: tải lên, danh sách, mở drawer xem chi tiết & xem trước, tải về, xóa */
export function V2AttachmentsPanel(props: V2AttachmentsPanelProps) {
  const { canEdit = false, drawerZIndex, className } = props;
  const s = useV2AttachmentsPanel(props);
  const { t } = s;
  const uploadProps = policyToUploadProps(s.policy);

  const categoryOptions = React.useMemo(
    () =>
      s.categories.map((c) => ({
        value: c,
        label: t(`v2.attachmentsPanel.categories.${c}`, c),
      })),
    [s.categories, t],
  );

  return (
    <div className={`flex flex-col gap-3 ${className ?? ""}`}>
      {canEdit && (
        <div className="flex flex-col gap-2">
          {s.categories.length > 1 && (
            <div className="flex items-center justify-between gap-2">
              <V2Text
                as="span"
                variant="caption"
                className="text-muted-fg shrink-0"
              >
                {t("v2.attachmentsPanel.category", "Loại tài liệu")}
              </V2Text>
              <V2Combobox
                options={categoryOptions}
                value={s.activeCategory ?? null}
                onValueChange={(val) => val && s.setCategory(val)}
                searchable={false}
                clearable={false}
                aria-label={t("v2.attachmentsPanel.category", "Loại tài liệu")}
                className="w-[150px]"
              />
            </div>
          )}
          <V2FileUpload
            multiple
            disabled={s.uploading || !s.policy}
            onFilesSelected={s.onFilesSelected}
            hint={
              s.policy
                ? `${s.policy.allowedExtensions.join(", ").toUpperCase()} · ${t("v2.attachmentsPanel.maxSize", "tối đa")} ${formatFileSize(s.policy.maxFileBytes)}`
                : undefined
            }
            {...uploadProps}
          />
        </div>
      )}

      {s.query.isLoading && (
        <V2Text variant="caption" className="text-muted-fg block">
          {t("v2.attachmentsPanel.loading", "Đang tải...")}
        </V2Text>
      )}
      {!s.query.isLoading && s.items.length === 0 && (
        <V2Text variant="caption" className="text-muted-fg block">
          {t("v2.attachmentsPanel.empty", "Chưa có tài liệu")}
        </V2Text>
      )}

      {s.items.length > 0 && (
        <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
          {s.items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 px-3 py-2">
              <div
                role="button"
                tabIndex={0}
                onClick={() => void s.openPreview(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    void s.openPreview(item);
                  }
                }}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                <V2Text
                  as="div"
                  variant="body-sm"
                  weight="medium"
                  className="truncate text-foreground hover:text-primary transition-colors"
                  title={item.fileName}
                >
                  {item.fileName}
                </V2Text>
                <V2Text
                  as="div"
                  variant="caption"
                  className="text-xs text-muted-fg"
                >
                  {t(
                    `v2.attachmentsPanel.categories.${item.category}`,
                    item.category,
                  )}{" "}
                  · {formatFileSize(item.fileSize)}
                </V2Text>
              </div>
              <V2Button
                size="sm"
                variant="ghost"
                aria-label={t("v2.attachmentsPanel.preview", "Xem trước")}
                onClick={() => void s.openPreview(item)}
              >
                <Eye className="h-4 w-4" />
              </V2Button>
              <V2Button
                size="sm"
                variant="ghost"
                aria-label={t("v2.attachmentsPanel.download", "Tải xuống")}
                onClick={() => void s.download(item)}
              >
                <Download className="h-4 w-4" />
              </V2Button>
              {canEdit && (
                <V2Button
                  size="sm"
                  variant="ghost"
                  aria-label={t("v2.attachmentsPanel.delete", "Xóa")}
                  onClick={() => s.setDeleteTarget(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </V2Button>
              )}
            </li>
          ))}
        </ul>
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
