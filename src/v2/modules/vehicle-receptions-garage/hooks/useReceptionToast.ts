import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../receptionsGarage.locale";

/** Thông báo thành công/lỗi theo khóa `v2.receptionsGarage.toast.*`. */
export function useReceptionToast() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  return React.useMemo(
    () => ({
      t,
      ok: (key: string) =>
        showToast({
          title: t(`v2.receptionsGarage.toast.${key}`),
          variant: "success",
        }),
      fail: (error: unknown) =>
        showToast({
          title: extractV2ApiError(error, t("v2.receptionsGarage.toast.error")),
          variant: "destructive",
        }),
      warn: (title: string) => showToast({ title, variant: "warning" }),
    }),
    [showToast, t],
  );
}
