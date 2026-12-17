import { useQuery } from "@tanstack/react-query";
import { V2AttachmentDetailDrawer } from "@/v2/shared/components/organisms/v2-attachment-detail-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fileAttachmentsV2Api } from "../api/fileAttachmentsApi";
import { fileAttachmentsKeys } from "../api/queries/fileAttachmentsKeys";

export interface FileAttachmentDrawerProps {
  recordId: string;
  onClose: () => void;
}

/** Chi tiết tài liệu, chỉ đọc: thông tin, chứng từ sở hữu và xem trước */
export function FileAttachmentDrawer({
  recordId,
  onClose,
}: FileAttachmentDrawerProps) {
  const { t } = useV2Translation();
  const detail = useQuery({
    queryKey: fileAttachmentsKeys.detail(recordId),
    queryFn: () => fileAttachmentsV2Api.get(recordId),
  });
  const preview = useQuery({
    queryKey: [...fileAttachmentsKeys.detail(recordId), "preview"],
    queryFn: () => fileAttachmentsV2Api.downloadUrl(recordId, true),
    staleTime: 60_000,
  });
  const row = detail.data ?? null;

  return (
    <V2AttachmentDetailDrawer
      open
      onClose={onClose}
      file={row}
      loading={detail.isLoading}
      previewLoading={preview.isLoading}
      previewError={
        preview.error
          ? t("v2.attachmentsPanel.previewError", "Không mở được tệp")
          : null
      }
      previewFile={
        row && preview.data
          ? {
              name: row.fileName,
              mimeType: row.mimeType ?? undefined,
              url: preview.data.url,
              fetchBlob: () => fileAttachmentsV2Api.downloadBlob(row.id),
            }
          : null
      }
      onDownload={
        row
          ? () => {
              void fileAttachmentsV2Api
                .downloadUrl(row.id, false)
                .then(({ url }) => window.open(url, "_blank", "noopener"));
            }
          : undefined
      }
    />
  );
}
