import * as React from "react";
import { X } from "lucide-react";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2FileUpload } from "@/v2/shared/components/molecules/v2-file-upload";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2PendingFilesFieldProps } from "./V2PendingFilesField.type";
import "./v2PendingFilesField.locale";

/** Chọn trước tệp đính kèm khi tạo chứng từ (chưa có id); tải lên sau khi lưu. */
export const V2PendingFilesField: React.FC<V2PendingFilesFieldProps> = ({
  files,
  onAdd,
  onRemove,
  maxFiles,
  accept,
  maxSizeBytes,
  label,
  hint,
  compact,
  disabled,
  className,
}) => {
  const { t } = useV2Translation();
  const [rejected, setRejected] = React.useState(false);
  const remaining =
    maxFiles === undefined ? undefined : Math.max(0, maxFiles - files.length);
  const full = remaining === 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <V2Text as="div" variant="caption" weight="medium">
        {label ?? t("v2.pendingFiles.label")}
        {maxFiles !== undefined && (
          <V2Text as="span" variant="caption" color="muted" className="ml-1.5">
            ({t("v2.pendingFiles.limit", { max: maxFiles })})
          </V2Text>
        )}
      </V2Text>
      {full ? (
        <V2Text as="div" variant="helper" data-testid="v2-pending-files-full">
          {t("v2.pendingFiles.full", { max: maxFiles })}
        </V2Text>
      ) : (
        <V2FileUpload
          multiple={remaining === undefined || remaining > 1}
          maxFiles={remaining}
          accept={accept}
          maxSizeBytes={maxSizeBytes}
          hint={hint}
          compact={compact}
          disabled={disabled}
          onFilesSelected={(accepted, skipped) => {
            setRejected(skipped.length > 0);
            if (accepted.length) onAdd(accepted);
          }}
        />
      )}
      {rejected && !full && (
        <V2Text as="div" variant="helper" color="warning">
          {t("v2.pendingFiles.rejected")}
        </V2Text>
      )}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {files.map((f, idx) => (
            <V2Badge
              key={`${f.name}-${idx}`}
              variant={V2BadgeVariant.SECONDARY}
              size={V2BadgeSize.XS}
              className="gap-1 pr-1"
            >
              <V2Text
                as="span"
                variant="caption"
                className="max-w-[160px] truncate text-[11px]"
              >
                {f.name}
              </V2Text>
              <V2Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-3.5 w-3.5 p-0"
                disabled={disabled}
                aria-label={t("v2.pendingFiles.remove", { name: f.name })}
                onClick={() => onRemove(idx)}
              >
                <V2Icon icon={X} size={10} />
              </V2Button>
            </V2Badge>
          ))}
        </div>
      )}
    </div>
  );
};
