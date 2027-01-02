import * as React from "react";
import { InvoiceCategoryField } from "@/v2/core/invoices";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface InvoiceBulkCategoryModalProps {
  count: number;
  direction: "IN" | "OUT";
  saving: boolean;
  onApply: (categoryId: string | null) => void;
  onClose: () => void;
}

/** Chọn một mục đích cho các hóa đơn đang chọn; để trống = bỏ mục đích */
export function InvoiceBulkCategoryModal(props: InvoiceBulkCategoryModalProps) {
  const { t } = useV2Translation();
  const [categoryId, setCategoryId] = React.useState<string | null>(null);

  return (
    <V2ConfirmModal
      open
      hideIcon
      title={`${t("v2.invoices.bulkCategory.title", "Đặt mục đích hóa đơn")} (${props.count})`}
      message={
        <InvoiceCategoryField
          value={categoryId}
          direction={props.direction}
          onChange={setCategoryId}
        />
      }
      confirmLabel={t("v2.invoices.bulkCategory.apply", "Áp dụng")}
      cancelLabel={t("v2.invoices.actions.cancel", "Hủy")}
      isLoading={props.saving}
      onConfirm={() => props.onApply(categoryId)}
      onCancel={props.onClose}
    />
  );
}
