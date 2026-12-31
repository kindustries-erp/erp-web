import * as React from "react";
import type { VatRateSetting } from "@/v2/core/vat-rates";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { VatRateInput } from "../api/vatRateSettingsApi";
import { useVatRateMutations, useVatRatesQuery } from "../hooks/useVatRates";
import "../vatRateSettings.locale";

/** Danh sách mức thuế, hộp thêm/sửa (`form`: `null` đóng, `{}` thêm mới) và xóa có xác nhận. */
export function useVatRateSettingsPage() {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.vatRateSettings.${key}`, options);
  const showToast = useV2ToastStore((s) => s.showToast);
  const query = useVatRatesQuery();
  const { save, remove } = useVatRateMutations();
  const [form, setForm] = React.useState<{ row?: VatRateSetting } | null>(null);
  const [deleting, setDeleting] = React.useState<VatRateSetting | null>(null);
  const canEdit = useV2HasPermission({
    collection: V2ErpResource.COMPANY_PROFILE,
    action: V2ErpAction.UPDATE,
  });

  const run = async (
    action: () => Promise<unknown>,
    okKey: string,
    done: () => void,
  ) => {
    try {
      await action();
      showToast({ title: tr(okKey), variant: "success" });
      done();
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, tr("failed")),
        variant: "destructive",
      });
    }
  };

  return {
    tr,
    canEdit,
    rates: query.data ?? [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    form,
    setForm,
    saving: save.isPending,
    submit: (input: VatRateInput) =>
      run(
        () => save.mutateAsync({ id: form?.row?.id, input }),
        "saved",
        () => setForm(null),
      ),
    deleting,
    setDeleting,
    removing: remove.isPending,
    confirmDelete: async () => {
      if (deleting)
        await run(
          () => remove.mutateAsync(deleting.id),
          "deleted",
          () => setDeleting(null),
        );
    },
  };
}
