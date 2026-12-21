import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { KGARA_SYNC_UI_ENABLED } from "@/v2/shared/constants";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { caseSyncApi } from "../api/caseSyncApi";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Tải lại một phiếu từ KGara. Không có quyền (API đòi `create`) thì trả `undefined`.
 * @deprecated KGara đã ngừng (2026-12-20, KINDU-5634): `KGARA_SYNC_UI_ENABLED` tắt thì ẩn nút.
 */
export function useGarageCaseKgaraSync(
  caseId: string,
  record?: GarageCaseDetail,
) {
  const { t } = useV2Translation();
  const canSync = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const client = useQueryClient();
  const sync = useMutation({
    mutationFn: (id: string) => caseSyncApi.syncCase(id),
    onSuccess: () =>
      toast(
        t("v2.garageCasesPage.toast.caseSynced", "Đã đồng bộ phiếu từ KGara"),
        "success",
      ),
    onError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.caseSyncFailed",
            "Không đồng bộ được phiếu từ KGara",
          ),
        ),
        "destructive",
      ),
    onSettled: () => invalidateCaseData(client),
  });

  if (!canSync) return undefined;
  return {
    // Mở phiếu khác trong lúc đang đồng bộ thì phiếu đó không hiện trạng thái chạy.
    syncing: sync.isPending && sync.variables === caseId,
    available:
      KGARA_SYNC_UI_ENABLED &&
      record?.origin === "KGARA_SYNC" &&
      Boolean(record.externalId),
    onSync: () => sync.mutate(caseId),
  };
}
