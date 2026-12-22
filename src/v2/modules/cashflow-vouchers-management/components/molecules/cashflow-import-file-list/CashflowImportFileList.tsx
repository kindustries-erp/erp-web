import * as React from "react";
import { Eye, X } from "lucide-react";
import { formatFileSize, V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface CashflowImportFileListProps {
  files: File[];
  disabled?: boolean;
  onPreview: (file: File) => void;
  onRemove: (index: number) => void;
}

/** Tệp đã chọn: xem nội dung gốc hoặc bỏ tệp trước khi import. */
export const CashflowImportFileList: React.FC<CashflowImportFileListProps> = ({
  files,
  disabled,
  onPreview,
  onRemove,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.import.${key}`);
  if (!files.length) return null;

  return (
    <ul className="flex flex-col gap-1">
      {files.map((file, index) => (
        <li
          key={`${file.name}-${file.size}`}
          className="flex items-center justify-between gap-2 rounded border border-border px-2 py-1 text-sm"
        >
          <span className="flex min-w-0 flex-1 items-baseline gap-2">
            <V2Text truncate>{file.name}</V2Text>
            <V2Text
              variant="caption"
              className="shrink-0 text-muted-foreground"
            >
              {formatFileSize(file.size)}
            </V2Text>
          </span>
          <span className="flex shrink-0 items-center">
            <V2Button
              variant="ghost"
              size="sm"
              aria-label={`${k("viewFile")} ${file.name}`}
              onClick={() => onPreview(file)}
            >
              <Eye aria-hidden className="h-4 w-4" />
            </V2Button>
            <V2Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              aria-label={`${k("remove")} ${file.name}`}
              onClick={() => onRemove(index)}
            >
              <X aria-hidden className="h-4 w-4" />
            </V2Button>
          </span>
        </li>
      ))}
    </ul>
  );
};
CashflowImportFileList.displayName = "CashflowImportFileList";
