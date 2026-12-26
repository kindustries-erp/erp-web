import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import {
  V2FileUpload,
  type V2RejectedFile,
} from "@/v2/shared/components/molecules/v2-file-upload";
import type { V2FilePolicy } from "@/v2/shared/files";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatFileSize,
  policyToUploadProps,
} from "./V2AttachmentsPanel.helper";

export interface V2AttachmentUploadSectionProps {
  categories: string[];
  activeCategory?: string;
  onCategoryChange: (value: string) => void;
  policy: V2FilePolicy | null;
  uploading: boolean;
  onFilesSelected: (accepted: File[], rejected: V2RejectedFile[]) => void;
  /** Tổng số tệp tối đa của owner (vd. phiếu thu chi: 3); đủ thì ẩn ô tải lên. */
  maxFiles?: number;
  /** Số tệp owner đang có, để tính số tệp còn được tải. */
  currentCount?: number;
  /** Ô tải lên thấp một hàng. */
  compact?: boolean;
}

/** Khối chọn danh mục tài liệu + vùng kéo thả tải lên dùng chung cho cả 2 variant */
export const V2AttachmentUploadSection: React.FC<
  V2AttachmentUploadSectionProps
> = ({
  categories,
  activeCategory,
  onCategoryChange,
  policy,
  uploading,
  onFilesSelected,
  maxFiles,
  currentCount = 0,
  compact,
}) => {
  const { t } = useV2Translation();
  const uploadProps = React.useMemo(
    () => policyToUploadProps(policy),
    [policy],
  );

  const categoryOptions = React.useMemo(
    () =>
      categories.map((c) => ({
        value: c,
        label: t(`v2.attachmentsPanel.categories.${c}`, c),
      })),
    [categories, t],
  );

  const remaining =
    maxFiles === undefined ? undefined : Math.max(0, maxFiles - currentCount);
  if (remaining === 0)
    return (
      <V2Text as="div" variant="helper" data-testid="v2-attachments-full">
        {t("v2.attachmentsPanel.full", { max: maxFiles })}
      </V2Text>
    );
  // Mỗi lần chọn không vượt quá số tệp còn được tải của owner.
  const allowed =
    remaining === undefined
      ? uploadProps.maxFiles
      : Math.min(remaining, uploadProps.maxFiles ?? remaining);
  const limitHint =
    maxFiles !== undefined
      ? ` · ${t("v2.attachmentsPanel.limit", { max: maxFiles })}`
      : "";

  return (
    <div className="flex flex-col gap-2">
      {categories.length > 1 && (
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
            value={activeCategory ?? null}
            onValueChange={(val) => val && onCategoryChange(val)}
            searchable={false}
            clearable={false}
            aria-label={t("v2.attachmentsPanel.category", "Loại tài liệu")}
            className="w-[150px]"
          />
        </div>
      )}
      <V2FileUpload
        compact={compact}
        multiple={allowed === undefined || allowed > 1}
        disabled={uploading || !policy}
        onFilesSelected={onFilesSelected}
        hint={
          policy
            ? `${policy.allowedExtensions.join(", ").toUpperCase()} · ${t("v2.attachmentsPanel.maxSize", "tối đa")} ${formatFileSize(policy.maxFileBytes)}${limitHint}`
            : undefined
        }
        {...uploadProps}
        maxFiles={allowed}
      />
    </div>
  );
};
