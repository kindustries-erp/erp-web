import { useState } from "react";
import {
  GarageCaseVoucherForm,
  createGarageVoucherDraft,
  hasGarageVoucherErrors,
  toGarageVoucherPayload,
  validateGarageVoucherDraft,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherErrors,
  type GarageOtherVoucherScope,
} from "@/v2/core/cases-garage";
import {
  GarageCashflowPartnerField,
  GarageVoucherBalancesModal,
  changedVoucherBalances,
  voucherSavedToast,
  type GarageVoucherBalancesResult,
} from "@/v2/modules/cashflow-vouchers-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCreateCaseVoucherMutation } from "../../api/queries/useCaseVouchers";

export interface GarageCaseVoucherCreateModalProps {
  caseId: string;
  context: GarageCaseVoucherContext;
  /** Có thì form chỉ cho loại phiếu, nội dung này và mang tên "Khoản khác". */
  scope?: GarageOtherVoucherScope;
  onClose: () => void;
}

/** Tạo phiếu thu chi cho phiếu dịch vụ, lưu xong hiện số dư nợ nếu có đổi. Chỉ mount khi mở để mỗi lần mở có form mới điền sẵn. */
export function GarageCaseVoucherCreateModal({
  caseId,
  context,
  scope,
  onClose,
}: GarageCaseVoucherCreateModalProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseVouchers.create.${key}`, options);
  const [draft, setDraft] = useState(() =>
    createGarageVoucherDraft(
      context,
      scope?.canReceive === false ? "PAYMENT" : "RECEIPT",
    ),
  );
  const [errors, setErrors] = useState<GarageCaseVoucherErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [saved, setSaved] = useState<GarageVoucherBalancesResult | null>(null);

  const { create, isSaving } = useCreateCaseVoucherMutation(caseId, {
    onCreated: ({ voucherCode }, balances, issues) => {
      useV2ToastStore
        .getState()
        .showToast(
          voucherSavedToast(tr("success", { code: voucherCode }), issues),
        );
      const changed = changedVoucherBalances(balances);
      if (changed.length) setSaved({ voucherCode, balances: changed });
      else onClose();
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

  if (saved)
    return <GarageVoucherBalancesModal result={saved} onClose={onClose} />;

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && !isSaving && onClose()}
      title={tr(scope ? "other" : "title")}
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
          <V2Button type="button" onClick={submit} disabled={isSaving}>
            {tr("save")}
          </V2Button>
        </>
      }
    >
      <GarageCaseVoucherForm
        context={context}
        scope={scope}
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
