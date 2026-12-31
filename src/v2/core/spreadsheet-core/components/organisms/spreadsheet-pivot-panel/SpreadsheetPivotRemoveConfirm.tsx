import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface SpreadsheetPivotRemoveConfirmProps {
  /** Sheet sắp xóa và các pivot lấy số từ sheet đó; null thì đóng. */
  removing: { name: string; pivots: string[] } | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Hỏi trước khi xóa sheet đang là nguồn của pivot. */
export const SpreadsheetPivotRemoveConfirm: React.FC<
  SpreadsheetPivotRemoveConfirmProps
> = ({ removing, onConfirm, onCancel }) => {
  const { t } = useV2Translation();
  return (
    <V2ConfirmModal
      open={Boolean(removing)}
      variant="danger"
      title={t("v2.spreadsheet.pivot.removeTitle", {
        name: removing?.name ?? "",
      })}
      message={t("v2.spreadsheet.pivot.removeMessage", {
        pivots: removing?.pivots.join(", ") ?? "",
      })}
      confirmLabel={t("v2.spreadsheet.pivot.removeConfirm")}
      cancelLabel={t("v2.spreadsheet.merge.cancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
      onOpenChange={(next) => !next && onCancel()}
    />
  );
};
SpreadsheetPivotRemoveConfirm.displayName = "SpreadsheetPivotRemoveConfirm";
