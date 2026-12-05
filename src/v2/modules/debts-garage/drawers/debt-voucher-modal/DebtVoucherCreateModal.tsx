import { useState } from "react";
import {
  GarageCaseVoucherForm,
  createGarageVoucherDraft,
  hasGarageVoucherErrors,
  toGarageVoucherPayload,
  validateGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherErrors,
} from "@/v2/core/cases-garage";
import { GarageCashflowPartnerField } from "@/v2/modules/cashflow-vouchers-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCreateDebtVoucherMutation } from "../../api";

export interface DebtVoucherCreateModalProps {
  caseId: string;
  context: GarageCaseVoucherContext;
  onClose: () => void;
}

/**
 * Tạo phiếu thu cho một phiếu còn nợ từ drawer xe. Form và luật nhập dùng chung lõi `cases-garage`.
 * Chỉ mount khi mở để mỗi lần mở có form mới điền sẵn.
 */
export function DebtVoucherCreateModal({
  caseId,
  context,
  onClose,
}: DebtVoucherCreateModalProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseVouchers.create.${key}`, options);
  const [draft, setDraft] = useState(() => createGarageVoucherDraft(context));
  const [errors, setErrors] = useState<GarageCaseVoucherErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { create, isSaving } = useCreateDebtVoucherMutation(caseId, {
    onCreated: (voucher) => {
      useV2ToastStore.getState().showToast({
        title: tr("success", { code: voucher.voucherCode }),
        variant: "success",
      });
      onClose();
    },
    onError: (error) => setSubmitError(extractV2ApiError(error, tr("failed"))),
  });

  const submit = () => {
    const found = validateGarageVoucherDraft(draft);
    setErrors(found);
    if (hasGarageVoucherErrors(found)) return;
    setSubmitError(null);
    create(toGarageVoucherPayload(draft));
  };

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !isSaving && onClose()}
      title={tr("title")}
      description={[context.caseCode, context.licensePlate]
        .filter(Boolean)
        .join(" · ")}
      size="lg"
      footer={
        <>
          <V2Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            {tr("cancel")}
          </V2Button>
          <V2Button
            type="button"
            onClick={submit}
            disabled={isSaving}
            data-testid="debt-voucher-save"
          >
            {tr("save")}
          </V2Button>
        </>
      }
    >
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={setDraft}
        errors={errors}
        submitError={submitError}
        disabled={isSaving}
        partnerSlot={
          <GarageCashflowPartnerField
            draft={draft}
            onDraftChange={setDraft}
            errors={errors}
            disabled={isSaving}
          />
        }
      />
    </V2Modal>
  );
}
