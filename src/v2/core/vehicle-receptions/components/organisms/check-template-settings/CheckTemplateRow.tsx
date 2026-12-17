import * as React from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ToolbarIconButton } from "@/v2/shared/components/atoms/v2-toolbar-icon-button";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { CheckTemplate } from "../../../domain/types/vehicleReception.types";

export interface CheckTemplateRowProps {
  row: CheckTemplate;
  /** Nhãn phụ (ví dụ kiểu kết quả của khối) */
  extra?: React.ReactNode;
  isFirst: boolean;
  isLast: boolean;
  disabled?: boolean;
  onMove: (row: CheckTemplate, delta: -1 | 1) => void;
  onEdit: (row: CheckTemplate) => void;
  onDelete: (row: CheckTemplate) => void;
}

/** Một dòng cấu hình: tên, mã, nhãn trạng thái và nút lên/xuống/sửa/xóa. */
export const CheckTemplateRow: React.FC<CheckTemplateRowProps> = ({
  row,
  extra,
  isFirst,
  isLast,
  disabled,
  onMove,
  onEdit,
  onDelete,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.vehicleReceptions.settings.${key}`);
  return (
    <div
      data-testid={`template-row-${row.code}`}
      className={cn(
        "flex items-center gap-2 py-1.5",
        !row.isActive && "opacity-60",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        <V2Text as="span" className="text-sm font-medium">
          {row.name}
        </V2Text>
        {extra}
        {row.isRequired && (
          <V2Badge variant="warning" size="xs">
            {t("v2.vehicleReceptions.photos.required")}
          </V2Badge>
        )}
        {row.requirePhotoWhenNg && (
          <V2Badge variant="outline" size="xs">
            {t("v2.vehicleReceptions.checklist.photoRequired")}
          </V2Badge>
        )}
        {!row.isActive && (
          <V2Badge variant="secondary" size="xs">
            {k("inactive")}
          </V2Badge>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <V2ToolbarIconButton
          label={`${k("moveUp")} ${row.name}`}
          icon={<ArrowUp className="h-3.5 w-3.5" />}
          disabled={disabled || isFirst}
          onClick={() => onMove(row, -1)}
        />
        <V2ToolbarIconButton
          label={`${k("moveDown")} ${row.name}`}
          icon={<ArrowDown className="h-3.5 w-3.5" />}
          disabled={disabled || isLast}
          onClick={() => onMove(row, 1)}
        />
        <V2ToolbarIconButton
          label={`${k("edit")} ${row.name}`}
          icon={<Pencil className="h-3.5 w-3.5" />}
          disabled={disabled}
          onClick={() => onEdit(row)}
        />
        {!row.isSystem && (
          <V2ToolbarIconButton
            label={`${k("delete")} ${row.name}`}
            icon={<Trash2 className="h-3.5 w-3.5 text-destructive" />}
            disabled={disabled}
            onClick={() => onDelete(row)}
          />
        )}
      </div>
    </div>
  );
};
CheckTemplateRow.displayName = "CheckTemplateRow";
