import type * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface DebtDiagnosisRemoveModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Hỏi lại trước khi bỏ xác nhận một dòng tiền. */
export const DebtDiagnosisRemoveModal: React.FC<
  DebtDiagnosisRemoveModalProps
> = (props) => {
  const { t } = useV2Translation();
  return (
    <V2ConfirmModal
      {...props}
      variant="warning"
      title={t("v2.debts.diagnosis.removeTitle")}
      message={t("v2.debts.diagnosis.removeMessage")}
      confirmLabel={t("v2.debts.diagnosis.remove")}
    />
  );
};
DebtDiagnosisRemoveModal.displayName = "DebtDiagnosisRemoveModal";
