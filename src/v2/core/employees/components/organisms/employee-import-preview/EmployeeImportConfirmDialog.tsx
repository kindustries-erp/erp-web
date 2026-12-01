import { V2ConfirmModal } from "@/v2/shared/components";
import type { EmployeeImportTranslate } from "./employeeImportPreview.type";

export interface EmployeeImportConfirmDialogProps {
  t: EmployeeImportTranslate;
  state: {
    confirmOpen: boolean;
    confirmMessage: string;
    submitting: boolean;
    confirmSubmit: () => void;
    cancelSubmit: () => void;
  };
}

/** Hộp xác nhận trước khi ghi dữ liệu import */
export function EmployeeImportConfirmDialog({
  t,
  state,
}: EmployeeImportConfirmDialogProps) {
  return (
    <V2ConfirmModal
      open={state.confirmOpen}
      title={t("v2.employees.import.confirmTitle", "Xác nhận import")}
      message={state.confirmMessage}
      confirmLabel={t("v2.employees.actions.confirm", "Xác nhận")}
      cancelLabel={t("v2.common.cancel", "Hủy")}
      variant="primary"
      isLoading={state.submitting}
      onConfirm={state.confirmSubmit}
      onCancel={state.cancelSubmit}
      onOpenChange={(next) => !next && state.cancelSubmit()}
    />
  );
}
