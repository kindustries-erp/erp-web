import * as React from "react";
import { Download, Eye, Trash2 } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import type { V2OwnerFile } from "@/v2/shared/files";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatFileSize } from "./V2AttachmentsPanel.helper";

export interface V2AttachmentListProps {
  items: V2OwnerFile[];
  isLoading: boolean;
  canEdit: boolean;
  /** ID tệp đang chọn (dùng cho variant PREVIEW để tô nổi bật dòng đang xem trước) */
  selectedId?: string | null;
  /** Hành động khi bấm vào dòng tệp (mở drawer ở COMPACT hoặc đổi preview ở PREVIEW) */
  onItemClick: (item: V2OwnerFile) => void;
  /** Hành động bấm nút Chi tiết / Xem trước trên từng dòng (luôn mở V2AttachmentDetailDrawer) */
  onOpenDetail: (item: V2OwnerFile) => void;
  onDownload: (item: V2OwnerFile) => void;
  onDeleteRequest: (item: V2OwnerFile) => void;
}

/** Danh sách tài liệu đính kèm dùng chung cho cả variant COMPACT và PREVIEW */
export const V2AttachmentList: React.FC<V2AttachmentListProps> = ({
  items,
  isLoading,
  canEdit,
  selectedId,
  onItemClick,
  onOpenDetail,
  onDownload,
  onDeleteRequest,
}) => {
  const { t } = useV2Translation();

  if (isLoading) {
    return (
      <V2Text variant="caption" className="text-muted-fg block">
        {t("v2.attachmentsPanel.loading", "Đang tải...")}
      </V2Text>
    );
  }

  if (items.length === 0) {
    return (
      <V2Text variant="caption" className="text-muted-fg block">
        {t("v2.attachmentsPanel.empty", "Chưa có tài liệu")}
      </V2Text>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
      {items.map((item) => {
        const isSelected = Boolean(selectedId && selectedId === item.id);
        return (
          <li
            key={item.id}
            className={cn(
              "flex items-center gap-2 px-3 py-2 transition-colors",
              isSelected && "bg-primary/5",
            )}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => onItemClick(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onItemClick(item);
                }
              }}
              className="min-w-0 flex-1 cursor-pointer text-left"
            >
              <V2Text
                as="div"
                variant="body-sm"
                weight="medium"
                className={cn(
                  "truncate transition-colors hover:text-primary",
                  isSelected ? "text-primary" : "text-foreground",
                )}
                title={item.fileName}
              >
                {item.fileName}
              </V2Text>
              <V2Text
                as="div"
                variant="caption"
                className="text-xs text-muted-fg"
              >
                {item.isOriginal &&
                  `${t("v2.attachmentsPanel.original", "PDF gốc")} · `}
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
              aria-label={t("v2.attachmentsPanel.viewDetail", "Xem chi tiết")}
              onClick={() => onOpenDetail(item)}
            >
              <Eye className="h-4 w-4" />
            </V2Button>
            <V2Button
              size="sm"
              variant="ghost"
              aria-label={t("v2.attachmentsPanel.download", "Tải xuống")}
              onClick={() => onDownload(item)}
            >
              <Download className="h-4 w-4" />
            </V2Button>
            {canEdit && (
              <V2Button
                size="sm"
                variant="ghost"
                aria-label={t("v2.attachmentsPanel.delete", "Xóa")}
                onClick={() => onDeleteRequest(item)}
              >
                <Trash2 className="h-4 w-4" />
              </V2Button>
            )}
          </li>
        );
      })}
    </ul>
  );
};
