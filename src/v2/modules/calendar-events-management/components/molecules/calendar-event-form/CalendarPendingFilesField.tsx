import * as React from "react";
import { Eye, Trash2, X } from "lucide-react";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import { V2FileUpload } from "@/v2/shared/components/molecules/v2-file-upload";
import { formatFileSize, formatMimeTypeLabel } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CalendarPendingFileDetailDrawer } from "./CalendarPendingFileDetailDrawer";

export interface CalendarPendingFilesFieldProps {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  onClear?: () => void;
}

export const CalendarPendingFilesField: React.FC<
  CalendarPendingFilesFieldProps
> = ({ files, onAdd, onRemove, onClear }) => {
  const { t } = useV2Translation();
  const [previewTarget, setPreviewTarget] = React.useState<{
    file: File;
    url: string;
  } | null>(null);

  React.useEffect(() => {
    return () => {
      if (previewTarget?.url) {
        URL.revokeObjectURL(previewTarget.url);
      }
    };
  }, [previewTarget]);

  const openDetail = (file: File) => {
    const url =
      typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(file)
        : "";
    setPreviewTarget({ file, url });
  };

  const handleClearAll = () => {
    if (onClear) {
      onClear();
      return;
    }
    for (let i = files.length - 1; i >= 0; i -= 1) {
      onRemove(i);
    }
  };

  return (
    <div className="space-y-2">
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
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <V2Text as="span" variant="caption" className="text-muted-fg">
              {t(
                "v2.calendarEvents.form.pendingFilesCount",
                "Đã chọn {{count}} tệp",
              ).replace("{{count}}", String(files.length))}
            </V2Text>
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={handleClearAll}
            >
              {t("v2.calendarEvents.form.clearAllPendingFiles", "Xóa tất cả")}
            </V2Button>
          </div>
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {files.map((f, idx) => (
              <li
                key={`${f.name}-${f.size}-${idx}`}
                className="flex items-center gap-2 px-3 py-2"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openDetail(f)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDetail(f);
                    }
                  }}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <V2Text
                    as="div"
                    variant="body-sm"
                    weight="medium"
                    className="truncate text-foreground hover:text-primary transition-colors"
                    title={f.name}
                  >
                    {f.name}
                  </V2Text>
                  <V2Text
                    as="div"
                    variant="caption"
                    className="text-xs text-muted-fg"
                  >
                    {formatMimeTypeLabel(f.type, t)} · {formatFileSize(f.size)}
                  </V2Text>
                </div>
                <V2Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={t(
                    "v2.calendarEvents.form.viewFileDetail",
                    "Xem chi tiết",
                  )}
                  onClick={() => openDetail(f)}
                >
                  <V2Icon icon={Eye} size={15} />
                </V2Button>
                <V2Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={t(
                    "v2.calendarEvents.form.removePendingFile",
                    "Xóa tệp",
                  )}
                  onClick={() => onRemove(idx)}
                >
                  <V2Icon icon={X} size={15} />
                </V2Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <CalendarPendingFileDetailDrawer
        target={previewTarget}
        onClose={() => setPreviewTarget(null)}
      />
    </div>
  );
};
