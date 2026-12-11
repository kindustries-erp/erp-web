import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface SpreadsheetMergeConfirmProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Hỏi trước khi gộp vùng có dữ liệu ngoài ô trên-trái (chỉ giữ giá trị ô trên-trái). */
export const SpreadsheetMergeConfirm: React.FC<
  SpreadsheetMergeConfirmProps
> = ({ open, onConfirm, onCancel }) => {
  const { t } = useV2Translation();
  return (
    <V2ConfirmModal
      open={open}
      title={t("v2.spreadsheet.merge.confirmTitle", "Gộp ô sẽ mất dữ liệu")}
      message={t(
        "v2.spreadsheet.merge.confirmMessage",
        "Vùng chọn có dữ liệu ở ngoài ô trên cùng bên trái. Khi gộp, chỉ giữ giá trị của ô trên cùng bên trái.",
      )}
      confirmLabel={t("v2.spreadsheet.merge.confirm", "Gộp ô")}
      cancelLabel={t("v2.spreadsheet.merge.cancel", "Hủy")}
      onConfirm={onConfirm}
      onCancel={onCancel}
      onOpenChange={(next) => !next && onCancel()}
    />
  );
};
SpreadsheetMergeConfirm.displayName = "SpreadsheetMergeConfirm";
