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

export interface CalendarPendingFilesFieldProps {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
}

export const CalendarPendingFilesField: React.FC<
  CalendarPendingFilesFieldProps
> = ({ files, onAdd, onRemove }) => {
  const { t } = useV2Translation();
  return (
    <div className="space-y-1.5">
      <V2Text as="div" variant="caption" weight="medium">
        {t(
          "v2.calendarEvents.form.pendingFilesLabel",
          "Đính kèm tài liệu (tùy chọn, nhiều tệp)",
        )}
      </V2Text>
      <V2FileUpload
        multiple
        onFilesSelected={(accepted) => accepted.length && onAdd(accepted)}
      />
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
                className="max-w-[140px] truncate text-[11px]"
              >
                {f.name}
              </V2Text>
              <V2Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-3.5 w-3.5 p-0"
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
