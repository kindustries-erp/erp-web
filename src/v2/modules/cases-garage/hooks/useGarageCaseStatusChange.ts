import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  GarageCaseDetail,
  GarageCaseDrawerStatusChange,
  GarageCaseStatus,
} from "@/v2/core/cases-garage";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { caseProgressApi } from "../api/caseProgressApi";
import { caseProgressKeys } from "../api/queries/caseProgressKeys";
import { caseWorkshopKeys } from "../api/queries/caseWorkshopKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Đổi trạng thái phiếu ở drawer chi tiết (`PATCH :id/status`, quyền `garage:update`), cùng luật chuyển với
 * Tiến độ xưởng. Không quyền hoặc chưa tải phiếu thì trả `undefined` (drawer chỉ hiện badge).
 */
export function useGarageCaseStatusChange(
  record?: GarageCaseDetail,
): GarageCaseDrawerStatusChange | undefined {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (v: { id: string; status: GarageCaseStatus }) =>
      caseProgressApi.updateStatus(v.id, v.status),
    onSuccess: (_data, v) =>
      toast(
        t("v2.garageCasesPage.toast.statusChanged", {
          defaultValue: "Đã chuyển phiếu sang {{status}}",
          status: t(`v2.garageCases.workshop.status.${v.status}`, v.status),
        }),
        "success",
      ),
    onError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.statusFailed",
            "Không đổi được trạng thái phiếu",
          ),
        ),
        "destructive",
      ),
    onSettled: () =>
      Promise.all([
        invalidateCaseData(client),
        client.invalidateQueries({ queryKey: caseProgressKeys.all }),
        client.invalidateQueries({ queryKey: caseWorkshopKeys.all }),
      ]),
  });

  if (!canUpdate || !record) return undefined;
  return {
    status: record.status,
    origin: record.origin,
    saving: change.isPending,
    onChange: (status) => change.mutate({ id: record.id, status }),
  };
}

/** Bản async của đổi trạng thái để `useGarageCaseEntryEdit` chỉ gửi khi bấm Lưu thay đổi. */
export function useGarageCaseStatusCommit(caseId: string) {
  const client = useQueryClient();
  return async (status: GarageCaseStatus) => {
    await caseProgressApi.updateStatus(caseId, status);
    await Promise.all([
      invalidateCaseData(client),
      client.invalidateQueries({ queryKey: caseProgressKeys.all }),
      client.invalidateQueries({ queryKey: caseWorkshopKeys.all }),
    ]);
  };
}
