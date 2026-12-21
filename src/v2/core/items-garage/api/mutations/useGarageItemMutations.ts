import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  extractV2ApiError,
  isDocumentInUseError,
} from "@/v2/shared/utils/v2ApiError";
import type { GarageItem, GarageItemFormValue } from "../../domain/garageItem";
import { garageItemsV2Api } from "../garageItemsApi";
import { garageItemsKeys } from "../queries/garageItemsKeys";

type Translate = (key: string, fallback?: string) => string;

export interface SaveGarageItemInput {
  id: string | null;
  form: GarageItemFormValue;
}

/** Tạo mới hoặc cập nhật; thành công làm mới danh sách và chạy `onSaved` với mã hàng đã lưu */
export function useSaveGarageItemMutation(
  t: Translate,
  onSaved: (item: GarageItem) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, form }: SaveGarageItemInput) =>
      id ? garageItemsV2Api.update(id, form) : garageItemsV2Api.create(form),
    onSuccess: async (item) => {
      await queryClient.invalidateQueries({ queryKey: garageItemsKeys.all });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.itemsGarage.form.saveSuccess", "Đã lưu thành công"),
      });
      onSaved(item);
    },
    onError: (error) => {
      // Chứng từ đang tham chiếu đã được modal DOCUMENT_IN_USE giải thích
      if (isDocumentInUseError(error)) return;
      const fallback = t(
        "v2.itemsGarage.form.saveError",
        "Không thể lưu dữ liệu",
      );
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
  });
}

/** Xóa mềm; thành công làm mới danh sách và chạy `onRemoved` */
export function useRemoveGarageItemMutation(
  t: Translate,
  onRemoved: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => garageItemsV2Api.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: garageItemsKeys.all });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.itemsGarage.delete.success", "Đã xóa"),
      });
      onRemoved();
    },
    onError: (error) => {
      if (isDocumentInUseError(error)) return;
      const fallback = t("v2.itemsGarage.delete.error", "Không thể xóa");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
  });
}
