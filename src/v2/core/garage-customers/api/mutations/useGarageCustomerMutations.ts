import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  extractV2ApiError,
  isDocumentInUseError,
} from "@/v2/shared/utils/v2ApiError";
import type {
  GarageCustomerFormValue,
  GarageCustomerRecord,
} from "../../domain/garageCustomer";
import type { GarageCustomerApi } from "../garageCustomerApi.type";
import type { GarageCustomerKeys } from "../garageCustomerKeys";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.garageCustomersPage.toast.${key}`;

export interface GarageCustomerMutationConfig {
  api: GarageCustomerApi;
  keys: GarageCustomerKeys;
}

export interface SaveGarageCustomerInput {
  id: string | null;
  form: GarageCustomerFormValue;
}

const toast = useV2ToastStore.getState;

/** Tạo hoặc cập nhật khách; lỗi 409 (SĐT thuộc khách khác) hiện đúng thông báo của API. */
export function useSaveGarageCustomerMutation(
  t: Translate,
  onSaved: (saved: GarageCustomerRecord, created: boolean) => void,
  { api, keys }: GarageCustomerMutationConfig,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, form }: SaveGarageCustomerInput) =>
      id ? api.update(id, form) : api.create(form),
    onSuccess: async (saved, { id }) => {
      await queryClient.invalidateQueries({ queryKey: keys.all });
      toast().showToast({
        variant: "success",
        title: id
          ? t(k("updateSuccess"), "Đã cập nhật khách hàng")
          : t(k("createSuccess"), "Đã thêm khách hàng"),
      });
      onSaved(saved, !id);
    },
    onError: (error, { id }) => {
      if (isDocumentInUseError(error)) return;
      toast().showToast({
        variant: "destructive",
        title: id
          ? t(k("updateError"), "Cập nhật khách hàng thất bại")
          : t(k("createError"), "Thêm khách hàng thất bại"),
        description: extractV2ApiError(
          error,
          t(k("saveError"), "Không thể lưu khách hàng"),
        ),
      });
    },
  });
}

/** Xóa mềm khách; thành công làm mới danh sách và chạy `onRemoved`. */
export function useRemoveGarageCustomerMutation(
  t: Translate,
  onRemoved: () => void,
  { api, keys }: GarageCustomerMutationConfig,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: keys.all });
      toast().showToast({
        variant: "success",
        title: t(k("deleteSuccess"), "Đã xóa khách hàng"),
      });
      onRemoved();
    },
    onError: (error) => {
      if (isDocumentInUseError(error)) return;
      const fallback = t(k("deleteError"), "Không thể xóa khách hàng");
      toast().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
  });
}
