import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useUpdateCareSettingMutation } from "../../../api/mutations/useCustomerCareMutations";
import {
  useCareRecipientsQuery,
  useCareSettingsQuery,
} from "../../../api/queries/useCustomerCareQueries";
import type { CareCampaign, CareSetting } from "../../../domain/customerCare";
import {
  isDisabling,
  isPhase1Campaign,
  toCareSettingForm,
  toCareSettingPatch,
  validateCareSettingForm,
  type CareSettingFormValue,
} from "../../../domain/customerCareRules";

/**
 * Form cài đặt một chiến dịch: nạp từ API, sửa tại chỗ, lưu bằng PATCH.
 * Tắt chiến dịch đang bật phải qua modal xác nhận (tin chờ gửi bị hủy).
 */
export function useCareCampaignCard(campaign: CareCampaign) {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CUSTOMER_CARE,
    action: V2ErpAction.UPDATE,
  });
  const settingsQuery = useCareSettingsQuery();
  const saved: CareSetting | undefined = settingsQuery.data?.find(
    (s) => s.key === campaign,
  );
  const recipients = useCareRecipientsQuery(canUpdate);
  const [form, setForm] = React.useState<CareSettingFormValue | null>(null);
  const [confirmDisable, setConfirmDisable] = React.useState(false);
  const [testOpen, setTestOpen] = React.useState(false);
  const update = useUpdateCareSettingMutation(t);

  // Nạp lại form mỗi khi bản đã lưu thay đổi (sau khi lưu hoặc làm mới).
  React.useEffect(() => {
    if (saved) setForm(toCareSettingForm(saved));
  }, [saved]);

  const editable = canUpdate && isPhase1Campaign(campaign);
  const error = form ? validateCareSettingForm(form, campaign) : null;
  const dirty = Boolean(
    form &&
    saved &&
    JSON.stringify(form) !== JSON.stringify(toCareSettingForm(saved)),
  );

  const patch = (changes: Partial<CareSettingFormValue>) =>
    setForm((prev) => (prev ? { ...prev, ...changes } : prev));

  const submit = () => {
    if (!form || error) return;
    update.mutate(
      { key: campaign, patch: toCareSettingPatch(form, campaign) },
      { onSettled: () => setConfirmDisable(false) },
    );
  };

  const save = () => {
    if (!form || error) return;
    if (isDisabling(saved, form)) setConfirmDisable(true);
    else submit();
  };

  const recipientOptions = (recipients.data ?? []).map((u) => ({
    value: u.id,
    label: u.fullName ? `${u.fullName} (${u.email})` : u.email,
  }));

  return {
    t,
    saved,
    form,
    error,
    dirty,
    editable,
    canUpdate,
    loading: settingsQuery.isLoading,
    saving: update.isPending,
    recipientOptions,
    patch,
    save,
    submit,
    reset: () => saved && setForm(toCareSettingForm(saved)),
    confirmDisable,
    cancelDisable: () => setConfirmDisable(false),
    testOpen,
    setTestOpen,
  };
}

export type CareCampaignCardState = ReturnType<typeof useCareCampaignCard>;
