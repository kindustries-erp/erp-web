import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { GarageItemGroupFormValue } from "../../domain/garageItemGroup";
import { garageItemGroupsV2Api } from "../garageItemGroupsApi";
import { garageItemsKeys } from "../queries/garageItemsKeys";

type Translate = (key: string, fallback?: string) => string;

const toastError = (error: unknown, fallback: string) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title: fallback,
    description: extractV2ApiError(error, fallback),
  });

export interface SaveGarageItemGroupInput {
  id: string | null;
  form: GarageItemGroupFormValue;
}

/** Tạo hoặc sửa nhóm; tài khoản hiệu lực của mã hàng đổi theo nên làm mới cả họ */
export function useSaveGarageItemGroupMutation(
  t: Translate,
  onSaved: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, form }: SaveGarageItemGroupInput) =>
      id
        ? garageItemGroupsV2Api.update(id, form)
        : garageItemGroupsV2Api.create(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: garageItemsKeys.all });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.itemsGarage.form.saveSuccess", "Đã lưu thành công"),
      });
      onSaved();
    },
    onError: (error) =>
      toastError(
        error,
        t("v2.itemsGarage.form.saveError", "Không thể lưu dữ liệu"),
      ),
  });
}

/** Xóa mềm nhóm; API chặn khi nhóm còn mã hàng */
export function useRemoveGarageItemGroupMutation(
  t: Translate,
  onRemoved: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => garageItemGroupsV2Api.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: garageItemsKeys.all });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.itemsGarage.delete.success", "Đã xóa"),
      });
      onRemoved();
    },
    onError: (error) =>
      toastError(error, t("v2.itemsGarage.delete.error", "Không thể xóa")),
  });
}
