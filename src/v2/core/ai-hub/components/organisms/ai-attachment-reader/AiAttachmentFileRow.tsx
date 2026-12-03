import { FileText, Sparkles, X } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2Switch,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface AiAttachmentFileRowProps {
  name: string;
  /** Tệp đã đính kèm vào chứng từ (không bật/tắt lưu, không xóa ở đây) */
  saved?: boolean;
  canRead: boolean;
  /** Hiện công tắc "Lưu vào phiếu" cho tệp tạm */
  canSave?: boolean;
  save?: boolean;
  reading: boolean;
  busy: boolean;
  error?: string;
  onRead: () => void;
  onToggleSave?: (save: boolean) => void;
  onRemove?: () => void;
}

/** Một dòng tệp trong khối "Tệp cho AI đọc": tên, nút đọc AI, công tắc lưu và xóa tệp tạm. */
export function AiAttachmentFileRow({
  name,
  saved = false,
  canRead,
  canSave = false,
  save = false,
  reading,
  busy,
  error,
  onRead,
  onToggleSave,
  onRemove,
}: AiAttachmentFileRowProps) {
  const { t } = useV2Translation();
  return (
    <li
      data-testid="ai-attachment-file"
      className="rounded-lg border border-border bg-surface px-3 py-2"
    >
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 shrink-0 text-muted-fg" />
        <V2Text truncate className="min-w-0 flex-1 text-sm">
          {name}
        </V2Text>
        {saved && (
          <V2Badge variant="success">
            {t("v2.aiHub.attachment.saved", "Đã lưu")}
          </V2Badge>
        )}
        {canRead && (
          <V2Button
            size="xs"
            variant="outline"
            isLoading={reading}
            disabled={busy}
            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
            onClick={onRead}
          >
            {t("v2.aiHub.attachment.read", "Đọc bằng AI")}
          </V2Button>
        )}
        {onRemove && (
          <V2Button
            size="icon-sm"
            variant="ghost"
            disabled={busy}
            aria-label={t("v2.aiHub.attachment.remove", "Bỏ tệp")}
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </V2Button>
        )}
      </div>
      {canSave && onToggleSave && (
        <V2Switch
          className="mt-2"
          checked={save}
          disabled={busy}
          onCheckedChange={onToggleSave}
          label={t("v2.aiHub.attachment.saveToDoc", "Lưu file vào phiếu")}
        />
      )}
      {error && (
        <V2Text role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </V2Text>
      )}
    </li>
  );
}
