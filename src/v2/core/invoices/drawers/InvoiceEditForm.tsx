import * as React from "react";
import {
  DrawerField,
  DrawerSection,
  V2MultiCombobox,
  V2Textarea,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";

interface Props {
  branchIds: string[];
  onBranchIdsChange: (next: string[]) => void;
  notes: string;
  onNotesChange: (next: string) => void;
  branchOptions: V2FilterOption[];
  isPosted: boolean;
}

/** Form chỉnh sửa nhanh hóa đơn V2: gán chi nhánh (từ /api/v2/branches) và ghi chú */
export const InvoiceEditForm: React.FC<Props> = ({
  branchIds,
  onBranchIdsChange,
  notes,
  onNotesChange,
  branchOptions,
  isPosted,
}) => {
  const { t } = useV2Translation();

  return (
    <DrawerSection
      title={t("v2.invoices.detail.generalSection", "Thông tin chung")}
    >
      <div className="flex flex-col gap-3">
        <DrawerField
          label={t("v2.invoices.detail.branch", "Chi nhánh")}
          helperText={
            isPosted
              ? t(
                  "v2.invoices.detail.branchesHintPosted",
                  "Hóa đơn đã hạch toán không thể đổi chi nhánh",
                )
              : undefined
          }
        >
          <V2MultiCombobox
            options={branchOptions}
            value={branchIds}
            onValueChange={onBranchIdsChange}
            disabled={isPosted}
            clearable={!isPosted}
            placeholder={t(
              "v2.invoices.detail.branchesPlaceholder",
              "Chọn chi nhánh...",
            )}
          />
        </DrawerField>
        <DrawerField label={t("v2.invoices.columns.note", "Ghi chú")}>
          <V2Textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder={t(
              "v2.invoices.detail.notesPlaceholder",
              "Nhập ghi chú nội bộ...",
            )}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
};
