import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCashflow.locale";
import { useGarageCancelImpactQuery } from "../../api";
import {
  GarageVoucherImpact,
  isImpactBlocking,
} from "../garage-voucher-impact";

export interface GarageCashflowCancelModalProps {
  voucher: { id: string; voucherCode: string };
  cancelling: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Hỏi trước khi hủy phiếu, nói trước công nợ và phần cấn sao kê sẽ đổi. Chỉ mount khi mở. */
export const GarageCashflowCancelModal: React.FC<
  GarageCashflowCancelModalProps
> = ({ voucher, cancelling, onConfirm, onClose }) => {
  const { t } = useV2Translation();
  const impact = useGarageCancelImpactQuery(voucher.id);
  return (
    <V2ConfirmModal
      open
      title={t("v2.garageCashflow.cancel.title")}
      message={
        <GarageVoucherImpact
          message={t("v2.garageCashflow.cancel.message", {
            code: voucher.voucherCode,
          })}
          impact={impact}
        />
      }
      confirmLabel={t("v2.garageCashflow.cancel.confirm")}
      cancelLabel={t("v2.garageCashflow.cancel.back")}
      variant="danger"
      isLoading={cancelling}
      confirmDisabled={isImpactBlocking(impact)}
      onConfirm={onConfirm}
      onCancel={onClose}
      onOpenChange={(open) => !open && onClose()}
    />
  );
};
GarageCashflowCancelModal.displayName = "GarageCashflowCancelModal";
