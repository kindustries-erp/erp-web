import * as React from "react";
import { Sparkles } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { DrawerSection, V2FileUpload } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { AI_INVOICE_ACCEPT, AI_INVOICE_MAX_BYTES } from "../../../aiHub.api";
import type { AiReadSource } from "../../../aiHub.type";
import type { AiLocalFile } from "../../../hooks/useAiAttachmentFiles";
import type { AiAttachmentReaderState } from "../../../hooks/useAiAttachmentReader";
import { AiAttachmentFileRow } from "./AiAttachmentFileRow";

export interface AiAttachmentReaderPanelProps {
  /** Được dùng AI đọc tệp (có quyền và chứng từ còn sửa được) */
  canRead: boolean;
  /** Hiện công tắc "Lưu file vào phiếu" cho tệp tạm */
  canSave: boolean;
  files: AiLocalFile[];
  /** Tệp đã đính kèm vào chứng từ mà AI đọc được (ảnh/PDF) */
  savedSources?: AiReadSource[];
  reader: Pick<
    AiAttachmentReaderState,
    "readingIds" | "isReading" | "errors" | "notice" | "read"
  >;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onToggleSave: (id: string, save: boolean) => void;
  /** Phần đính kèm đã lưu của chứng từ (vd `V2AttachmentsPanel`) */
  children?: React.ReactNode;
}

/** Khối "Tệp cho AI đọc" ở cột phải của drawer: chọn ảnh/PDF, đọc từng tệp hoặc đọc tất cả. */
export function AiAttachmentReaderPanel({
  canRead,
  canSave,
  files,
  savedSources = [],
  reader,
  onAdd,
  onRemove,
  onToggleSave,
  children,
}: AiAttachmentReaderPanelProps) {
  const { t } = useV2Translation();
  const [rejectError, setRejectError] = React.useState<string | null>(null);
  const localSources = files.map((item) => ({
    id: item.id,
    name: item.file.name,
    load: () => Promise.resolve(item.file),
  }));
  const allSources = [...localSources, ...savedSources];
  const busy = reader.isReading;
  const reading = (id: string) => reader.readingIds.includes(id);
  const readOne = (source: AiReadSource) => void reader.read([source]);

  return (
    <DrawerSection
      title={t("v2.aiHub.attachment.title", "Tệp đính kèm")}
      count={files.length + savedSources.length || undefined}
      titleExtra={
        canRead && allSources.length > 1 ? (
          <V2Button
            size="xs"
            variant="primary"
            isLoading={busy}
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
            onClick={() => void reader.read(allSources)}
          >
            {t("v2.aiHub.attachment.readAll", "Đọc tất cả")}
          </V2Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-2">
        {canRead && (
          <V2FileUpload
            multiple
            accept={AI_INVOICE_ACCEPT}
            maxSizeBytes={AI_INVOICE_MAX_BYTES}
            disabled={busy}
            title={t(
              "v2.aiHub.attachment.pick",
              "Kéo thả hoặc bấm để chọn ảnh, PDF",
            )}
            hint={t(
              "v2.aiHub.attachment.hint",
              "Hóa đơn, báo giá, danh sách viết tay. JPG, PNG, WEBP, PDF, tối đa 10MB",
            )}
            onFilesSelected={(accepted, rejected) => {
              if (accepted.length) onAdd(accepted);
              setRejectError(
                rejected.length
                  ? t(
                      "v2.aiHub.attachment.rejected",
                      "Có tệp bị bỏ qua: chỉ nhận JPG, PNG, WEBP, PDF tối đa 10MB.",
                    )
                  : null,
              );
            }}
          />
        )}
        {rejectError && (
          <V2Text role="alert" className="text-xs text-destructive">
            {rejectError}
          </V2Text>
        )}
        {allSources.length > 0 && (
          <ul className="flex flex-col gap-2">
            {files.map((item, index) => (
              <AiAttachmentFileRow
                key={item.id}
                name={item.file.name}
                canRead={canRead}
                canSave={canSave}
                save={item.save}
                reading={reading(item.id)}
                busy={busy}
                error={reader.errors[item.id]}
                onRead={() => readOne(localSources[index])}
                onToggleSave={(save) => onToggleSave(item.id, save)}
                onRemove={() => onRemove(item.id)}
              />
            ))}
            {canRead &&
              savedSources.map((source) => (
                <AiAttachmentFileRow
                  key={source.id}
                  name={source.name}
                  saved
                  canRead
                  reading={reading(source.id)}
                  busy={busy}
                  error={reader.errors[source.id]}
                  onRead={() => readOne(source)}
                />
              ))}
          </ul>
        )}
        {reader.notice && (
          <V2Text className="text-xs text-muted-fg">{reader.notice}</V2Text>
        )}
        {children}
      </div>
    </DrawerSection>
  );
}
